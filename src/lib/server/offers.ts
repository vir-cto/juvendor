import { FieldValue } from "firebase-admin/firestore";
import type { Transaction } from "firebase-admin/firestore";

import { adminDb } from "@/lib/server/firebase-admin";
import { ApiError } from "@/lib/server/api";
import {
  calcOffer,
  type Offer,
  type OfferFunding,
  type OfferResult,
} from "@/lib/offers/calc";

const OFFERS = "offers";

export type AppliedOffer = OfferResult & {
  offerId: string;
  title: string;
  fundedBy: OfferFunding;
};

export function toOffer(id: string, data: FirebaseFirestore.DocumentData): Offer {
  const approval = String(data.vendorApproval ?? "NOT_REQUIRED");
  const funding = String(data.fundedBy ?? "VENDOR");

  return {
    id,
    title: String(data.title ?? ""),
    createdBy: data.createdBy === "ERP" ? "ERP" : "VENDOR",
    fundedBy: funding === "PLATFORM" || funding === "SHARED" ? funding : "VENDOR",
    vendorSharePercent: Number(data.vendorSharePercent ?? 100),
    applicationId: typeof data.applicationId === "string" ? data.applicationId : null,
    moduleId: String(data.moduleId ?? ""),
    type: data.type === "PERCENT" ? "PERCENT" : "FLAT",
    value: Number(data.value ?? 0),
    minOrderPaise: Number(data.minOrderPaise ?? 0),
    maxDiscountPaise: data.maxDiscountPaise ? Number(data.maxDiscountPaise) : null,
    startsAtMs: Number(data.startsAtMs ?? 0),
    endsAtMs: Number(data.endsAtMs ?? 0),
    isActive: data.isActive === true,
    vendorApproval:
      approval === "PENDING" || approval === "ACCEPTED" || approval === "DECLINED"
        ? approval
        : "NOT_REQUIRED",
    totalUsageLimit: data.totalUsageLimit ? Number(data.totalUsageLimit) : null,
    perUserLimit: Math.max(1, Number(data.perUserLimit ?? 1) || 1),
    usedCount: Number(data.usedCount ?? 0),
    firstOrderOnly: data.firstOrderOnly === true,
    autoApply: data.autoApply === true,
  };
}

/**
 * For the checkout screen: every offer this customer can use on this cart right now,
 * best saving first. Includes the vendor's own offers and platform-wide ERP offers.
 */
export async function listApplicableOffers(params: {
  applicationId: string;
  moduleId: string;
  customerUid: string;
  subtotalPaise: number;
  isFirstOrder: boolean;
}): Promise<{ offer: Offer; result: OfferResult }[]> {
  const db = adminDb();

  const [mine, platform] = await Promise.all([
    db.collection(OFFERS).where("applicationId", "==", params.applicationId).where("isActive", "==", true).get(),
    db.collection(OFFERS).where("applicationId", "==", null).where("isActive", "==", true).get(),
  ]);

  const candidates = [...mine.docs, ...platform.docs]
    .map((d) => toOffer(d.id, d.data()))
    .filter((offer) => offer.moduleId === params.moduleId);

  const usage = await Promise.all(
    candidates.map((offer) => db.collection(OFFERS).doc(offer.id).collection("usage").doc(params.customerUid).get())
  );

  const eligible: { offer: Offer; result: OfferResult }[] = [];

  candidates.forEach((offer, index) => {
    const used = Number(usage[index].data()?.count ?? 0);
    if (used >= offer.perUserLimit) return;

    const result = calcOffer(offer, {
      subtotalPaise: params.subtotalPaise,
      isFirstOrder: params.isFirstOrder,
    });
    if (result) eligible.push({ offer, result });
  });

  return eligible.sort((a, b) => b.result.discountPaise - a.result.discountPaise);
}

/**
 * Call inside your order-creation transaction, BEFORE any write in that transaction.
 * Re-checks everything on the server and records the usage. Store the returned
 * object on the order as `offer`.
 */
export async function applyOfferInTransaction(
  tx: Transaction,
  params: {
    offerId: string;
    applicationId: string;
    moduleId: string;
    customerUid: string;
    subtotalPaise: number;
    isFirstOrder: boolean;
  },
): Promise<AppliedOffer> {
  const db = adminDb();
  const offerRef = db.collection(OFFERS).doc(params.offerId);
  const usageRef = offerRef.collection("usage").doc(params.customerUid);

  const [offerSnap, usageSnap] = await Promise.all([tx.get(offerRef), tx.get(usageRef)]);
  if (!offerSnap.exists) throw new ApiError(404, "This offer does not exist.");

  const offer = toOffer(offerSnap.id, offerSnap.data() ?? {});

  if (offer.applicationId && offer.applicationId !== params.applicationId) {
    throw new ApiError(409, "This offer is not valid for this store.");
  }
  if (offer.moduleId !== params.moduleId) {
    throw new ApiError(409, "This offer is not valid for this type of order.");
  }

  const used = Number(usageSnap.data()?.count ?? 0);
  if (used >= offer.perUserLimit) throw new ApiError(409, "You have already used this offer.");

  const result = calcOffer(offer, {
    subtotalPaise: params.subtotalPaise,
    isFirstOrder: params.isFirstOrder,
  });
  if (!result) throw new ApiError(409, "This offer does not apply to your order.");

  tx.update(offerRef, { usedCount: FieldValue.increment(1) });
  tx.set(usageRef, { count: used + 1, lastUsedAt: FieldValue.serverTimestamp() }, { merge: true });

  return { offerId: offer.id, title: offer.title, fundedBy: offer.fundedBy, ...result };
}