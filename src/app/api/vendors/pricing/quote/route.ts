// import { randomBytes } from "node:crypto";

// import { NextResponse } from "next/server";

// import {
//   COLLECTIONS,
//   MODULE_COLLECTIONS,
// } from "@/lib/shared-contracts/collections";
// import { ApiError, jsonError, readJson } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import { requireActiveVendor } from "@/lib/server/vendor-access";
// import { paise } from "@/lib/server/vendor-finance";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// // GST per module (from the JUONE pricing rules).
// const GST_RATE: Record<string, number> = {
//   FOOD: 5,
//   MART: 5,
//   PHARMACY: 5,
//   SHOPPING: 18,
//   STAY: 18,
//   HOME_SERVICES: 18,
// };

// function unitPaise(item: Record<string, unknown>): number {
//   if (typeof item.sellingPricePaise === "number") return paise(item.sellingPricePaise);

//   const rupees = Number(item.sellingPrice ?? item.price ?? 0);
//   return Number.isFinite(rupees) ? Math.max(0, Math.round(rupees * 100)) : 0;
// }

// // Preview only. The stored order snapshot is the real money.
// // The platform fee and JUONE extra come from JuERP (system_config/pricing).
// export async function POST(request: Request) {
//   try {
//     const body = await readJson(request);
//     const { applicationId, moduleId } = await requireActiveVendor(
//       request,
//       body.applicationId,
//     );

//     const catalog =
//       MODULE_COLLECTIONS[moduleId as keyof typeof MODULE_COLLECTIONS]?.CATALOG;

//     if (!catalog) {
//       throw new ApiError(400, "This module has no catalog.");
//     }

//     const lines = Array.isArray(body.items) ? body.items.slice(0, 50) : [];

//     if (lines.length === 0) {
//       throw new ApiError(400, "At least one item is required.");
//     }

//     const db = adminDb();
//     let subtotal = 0;
//     let packing = 0;

//     for (const line of lines) {
//       const itemId = typeof line?.itemId === "string" ? line.itemId.trim() : "";
//       const quantity = Number(line?.quantity);

//       if (!itemId || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000) {
//         throw new ApiError(400, "The quote contains an invalid item or quantity.");
//       }

//       const snapshot = await db.collection(catalog).doc(itemId).get();
//       const item = snapshot.data();

//       if (!snapshot.exists || !item || item.applicationId !== applicationId) {
//         throw new ApiError(404, "An item in the quote was not found.");
//       }

//       subtotal += unitPaise(item) * quantity;

//       if (moduleId === "FOOD") {
//         packing += paise(item.packingChargePaise) * quantity;
//       }
//     }

//     const config = (
//       await db.collection(COLLECTIONS.SYSTEM_CONFIG).doc("pricing").get()
//     ).data() ?? {};
//     const byModule =
//       config.byModule && typeof config.byModule === "object"
//         ? ((config.byModule as Record<string, Record<string, unknown>>)[moduleId] ?? {})
//         : {};

//     const platformFee = paise(byModule.platformFeePaise ?? config.platformFeePaise);
//     const juoneExtra = paise(byModule.juoneExtraPaise ?? config.juoneExtraPaise);
//     const gst = Math.round(((subtotal + packing) * (GST_RATE[moduleId] ?? 0)) / 100);

//     return NextResponse.json({
//       quoteId: `q_${randomBytes(8).toString("hex")}`,
//       currency: "INR",
//       subtotalPaise: subtotal + packing,
//       taxPaise: gst,
//       discountPaise: 0,
//       totalPaise: subtotal + packing + gst + platformFee + juoneExtra,
//       expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }























// import { randomBytes } from "node:crypto";
// import { NextResponse } from "next/server";
// import { MODULE_COLLECTIONS } from "@/lib/shared-contracts/collections";
// import { ApiError, jsonError, readJson } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import { requireActiveVendor } from "@/lib/server/vendor-access";
// import { paise } from "@/lib/server/vendor-finance";
// import { loadModulePricingConfig } from "@/lib/server/pricing-config";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// type Variant = { id?: unknown; sellingPrice?: unknown; isAvailable?: unknown };

// function rupeesToPaise(value: unknown): number {
//   const rupees = Number(value ?? 0);
//   return Number.isFinite(rupees) ? Math.max(0, Math.round(rupees * 100)) : 0;
// }

// function unitPaise(item: Record<string, unknown>, variant?: Variant): number {
//   if (variant) return rupeesToPaise(variant.sellingPrice);
//   if (typeof item.sellingPricePaise === "number") {
//     return paise(item.sellingPricePaise);
//   }
//   return rupeesToPaise(item.sellingPrice ?? item.price);
// }

// function packingPaise(item: Record<string, unknown>): number {
//   if (typeof item.packingChargePaise === "number") {
//     return paise(item.packingChargePaise);
//   }
//   return rupeesToPaise(item.packingCharge); // Food menu stores rupees
// }

// export async function POST(request: Request) {
//   try {
//     const body = await readJson(request);
//     const { applicationId, moduleId } = await requireActiveVendor(
//       request,
//       body.applicationId
//     );

//     const catalog =
//       MODULE_COLLECTIONS[moduleId as keyof typeof MODULE_COLLECTIONS]?.CATALOG;
//     if (!catalog) throw new ApiError(400, "This module has no catalog.");

//     const lines = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
//     if (lines.length === 0) {
//       throw new ApiError(400, "At least one item is required.");
//     }

//     const db = adminDb();
//     let subtotal = 0;
//     let packing = 0;

//     for (const line of lines) {
//       const itemId = typeof line?.itemId === "string" ? line.itemId.trim() : "";
//       const variantId = typeof line?.variantId === "string" ? line.variantId : "";
//       const quantity = Number(line?.quantity);

//       if (!itemId || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000) {
//         throw new ApiError(400, "The quote contains an invalid item or quantity.");
//       }

//       const snapshot = await db.collection(catalog).doc(itemId).get();
//       const item = snapshot.data();
//       if (!snapshot.exists || !item || item.applicationId !== applicationId) {
//         throw new ApiError(404, "An item in the quote was not found.");
//       }
//       if (item.isAvailable === false) {
//         throw new ApiError(409, `"${String(item.name ?? "An item")}" is currently unavailable.`);
//       }

//       let variant: Variant | undefined;
//       if (Array.isArray(item.variants) && item.variants.length > 0) {
//         variant = (item.variants as Variant[]).find((entry) => entry?.id === variantId);
//         if (!variant) throw new ApiError(400, "Select a size for this item.");
//         if (variant.isAvailable === false) {
//           throw new ApiError(409, "The selected size is unavailable.");
//         }
//       }

//       subtotal += unitPaise(item, variant) * quantity;
//       if (moduleId === "FOOD") packing += packingPaise(item) * quantity;
//     }

//     const config = await loadModulePricingConfig(moduleId);
//     const taxable = subtotal + packing;
//     const inclusive = config.taxMode === "INCLUSIVE";
//     const tax = inclusive
//       ? Math.round(taxable - taxable / (1 + config.gstRatePercent / 100))
//       : Math.round((taxable * config.gstRatePercent) / 100);

//     return NextResponse.json({
//       quoteId: `q_${randomBytes(8).toString("hex")}`,
//       currency: "INR",
//       subtotalPaise: taxable,
//       taxPaise: tax,
//       taxIncluded: inclusive,
//       platformFeePaise: config.platformFeePaise,
//       juoneExtraPaise: config.juoneExtraPaise,
//       discountPaise: 0,
//       totalPaise:
//         taxable + (inclusive ? 0 : tax) + config.platformFeePaise + config.juoneExtraPaise,
//       expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }



















import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { MODULE_COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";
import { paise } from "@/lib/server/vendor-finance";
import { loadModulePricingConfig } from "@/lib/server/pricing-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Variant = { id?: unknown; sellingPrice?: unknown; isAvailable?: unknown };

const PACKING_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING"]);
const NO_GST_MODULES = new Set(["MART", "PHARMACY"]);

function rupeesToPaise(value: unknown): number {
  const rupees = Number(value ?? 0);
  return Number.isFinite(rupees) ? Math.max(0, Math.round(rupees * 100)) : 0;
}

function unitPaise(item: Record<string, unknown>, variant?: Variant): number {
  if (variant) return rupeesToPaise(variant.sellingPrice);
  if (typeof item.sellingPricePaise === "number") {
    return paise(item.sellingPricePaise);
  }
  return rupeesToPaise(item.sellingPrice ?? item.price);
}

function packingPaise(item: Record<string, unknown>): number {
  if (typeof item.packingChargePaise === "number") {
    return paise(item.packingChargePaise);
  }
  return rupeesToPaise(item.packingCharge);
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { applicationId, moduleId } = await requireActiveVendor(
      request,
      body.applicationId
    );

    const catalog =
      MODULE_COLLECTIONS[moduleId as keyof typeof MODULE_COLLECTIONS]?.CATALOG;
    if (!catalog) throw new ApiError(400, "This module has no catalog.");

    const lines = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
    if (lines.length === 0) {
      throw new ApiError(400, "At least one item is required.");
    }

    const db = adminDb();
    let subtotal = 0;
    let packing = 0;

    for (const line of lines) {
      const itemId = typeof line?.itemId === "string" ? line.itemId.trim() : "";
      const variantId = typeof line?.variantId === "string" ? line.variantId : "";
      const quantity = Number(line?.quantity);

      if (!itemId || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000) {
        throw new ApiError(400, "The quote contains an invalid item or quantity.");
      }

      const snapshot = await db.collection(catalog).doc(itemId).get();
      const item = snapshot.data();
      if (!snapshot.exists || !item || item.applicationId !== applicationId) {
        throw new ApiError(404, "An item in the quote was not found.");
      }
      if (item.isAvailable === false) {
        throw new ApiError(409, `"${String(item.name ?? "An item")}" is currently unavailable.`);
      }

      let variant: Variant | undefined;
      if (Array.isArray(item.variants) && item.variants.length > 0) {
        variant = (item.variants as Variant[]).find((entry) => entry?.id === variantId);
        if (!variant) throw new ApiError(400, "Select a size for this item.");
        if (variant.isAvailable === false) {
          throw new ApiError(409, "The selected size is unavailable.");
        }
      }

      subtotal += unitPaise(item, variant) * quantity;
      if (PACKING_MODULES.has(moduleId)) packing += packingPaise(item) * quantity;
    }

    const config = await loadModulePricingConfig(moduleId);
    const taxable = subtotal + packing;
    const gstRate = NO_GST_MODULES.has(moduleId) ? 0 : config.gstRatePercent;
    const inclusive = config.taxMode === "INCLUSIVE" && gstRate > 0;
    const tax = inclusive
      ? Math.round(taxable - taxable / (1 + gstRate / 100))
      : Math.round((taxable * gstRate) / 100);

    const subtotalRupees = subtotal / 100;
    const deliveryWaived =
      (moduleId === "MART" && subtotalRupees >= 1000) ||
      (moduleId === "SHOPPING" && subtotalRupees >= 500);

    const platformFeePaise = config.platformFeePaise;
    const deliveryPaise = deliveryWaived ? 0 : 0;

    return NextResponse.json({
      quoteId: `q_${randomBytes(8).toString("hex")}`,
      currency: "INR",
      itemSubtotalPaise: subtotal,
      packingPaise: packing,
      subtotalPaise: taxable,
      taxPaise: tax,
      gstRatePercent: gstRate,
      taxIncluded: inclusive,
      platformFeePaise,
      deliveryPaise,
      deliveryWaived,
      juoneExtraPaise: config.juoneExtraPaise,
      discountPaise: 0,
      totalPaise:
        taxable +
        (inclusive ? 0 : tax) +
        platformFeePaise +
        deliveryPaise +
        config.juoneExtraPaise,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    });
  } catch (error) {
    return jsonError(error);
  }
}