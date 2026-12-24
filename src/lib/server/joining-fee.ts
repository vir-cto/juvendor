// // // import "server-only";

// // // import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// // // import { ApiError } from "./api";
// // // import { adminDb } from "./firebase-admin";

// // // export type JoiningFee = {
// // //   amountPaise: number;
// // //   source: "database" | "erp" | "default";
// // // };

// // // function toPaise(value: unknown): number | null {
// // //   if (typeof value !== "number" || !Number.isFinite(value)) return null;

// // //   const paise = Math.trunc(value);

// // //   return Number.isSafeInteger(paise) && paise >= 0 ? paise : null;
// // // }

// // // // 1) The database: vendor_joining_fee_config/{MODULE_ID}
// // // async function fromDatabase(moduleId: string): Promise<number | null> {
// // //   const snapshot = await adminDb()
// // //     .collection(COLLECTIONS.JOINING_FEE_CONFIG)
// // //     .doc(moduleId)
// // //     .get();

// // //   if (!snapshot.exists) return null;

// // //   const data = snapshot.data();

// // //   if (data?.enabled === false) {
// // //     throw new ApiError(503, "Registration is closed for this module right now.");
// // //   }

// // //   const paise = toPaise(data?.amountPaise);

// // //   if (paise === null) {
// // //     throw new ApiError(503, "The joining fee is set up incorrectly.");
// // //   }

// // //   return paise;
// // // }

// // // // 2) JuERP. A 404 or a reply with no amount means "not configured".
// // // // Any other failure is an error, never a free registration.
// // // async function fromErp(
// // //   moduleId: string,
// // //   authHeader: string | null,
// // // ): Promise<number | null> {
// // //   const base = process.env.JUERP_API_BASE_URL;

// // //   if (!base) return null;

// // //   const url = new URL(
// // //     "vendor/joining-fee",
// // //     base.endsWith("/") ? base : `${base}/`,
// // //   );
// // //   url.searchParams.set("moduleId", moduleId);

// // //   const headers: Record<string, string> = { Accept: "application/json" };

// // //   if (process.env.JUERP_API_KEY) {
// // //     headers["x-api-key"] = process.env.JUERP_API_KEY;
// // //   }

// // //   if (authHeader) {
// // //     headers.Authorization = authHeader;
// // //   }

// // //   const controller = new AbortController();
// // //   const timer = setTimeout(() => controller.abort(), 8000);

// // //   try {
// // //     const response = await fetch(url.toString(), {
// // //       method: "GET",
// // //       headers,
// // //       cache: "no-store",
// // //       signal: controller.signal,
// // //     });

// // //     if (response.status === 404) return null;

// // //     if (!response.ok) {
// // //       console.error("[joining-fee] ERP responded", response.status);
// // //       throw new ApiError(503, "The fee service is unavailable. Please try again.");
// // //     }

// // //     const body: unknown = await response.json().catch(() => null);

// // //     if (typeof body !== "object" || body === null) return null;

// // //     const record = body as Record<string, unknown>;

// // //     return toPaise(
// // //       record.amountPaise ??
// // //         record.joiningFeePaise ??
// // //         record.feePaise ??
// // //         record.amount_in_paise,
// // //     );
// // //   } catch (error) {
// // //     if (error instanceof ApiError) throw error;

// // //     console.error("[joining-fee] ERP request failed:", error);
// // //     throw new ApiError(503, "The fee service is unavailable. Please try again.");
// // //   } finally {
// // //     clearTimeout(timer);
// // //   }
// // // }

// // // export async function resolveJoiningFee(
// // //   moduleId: string,
// // //   authHeader: string | null,
// // // ): Promise<JoiningFee> {
// // //   const database = await fromDatabase(moduleId);

// // //   if (database !== null) {
// // //     return { amountPaise: database, source: "database" };
// // //   }

// // //   const erp = await fromErp(moduleId, authHeader);

// // //   if (erp !== null) {
// // //     return { amountPaise: erp, source: "erp" };
// // //   }

// // //   // Nothing is configured anywhere yet.
// // //   if (process.env.REQUIRE_JOINING_FEE === "true") {
// // //     throw new ApiError(503, "The joining fee is not configured yet.");
// // //   }

// // //   return { amountPaise: 0, source: "default" };
// // // }








// // import "server-only";

// // import { ApiError } from "./api";

// // export type JoiningFee = {
// //   amountPaise: number;
// //   required: boolean;
// //   source: "erp" | "default";
// // };

// // function toPaise(value: unknown): number | null {
// //   if (typeof value !== "number" || !Number.isFinite(value)) return null;
// //   const paise = Math.trunc(value);
// //   return Number.isSafeInteger(paise) && paise >= 0 ? paise : null;
// // }

// // /**
// //  * Registration fee is controlled by ERP.
// //  * Temporary rule (for now):
// //  * If ERP does not return a valid amount → treat as Free.
// //  */
// // export async function resolveJoiningFee(
// //   moduleId: string,
// //   authHeader: string | null,
// // ): Promise<JoiningFee> {
// //   const base = process.env.JUERP_API_BASE_URL;

// //   // No ERP URL configured → Free
// //   if (!base) {
// //     return {
// //       amountPaise: 0,
// //       required: false,
// //       source: "default",
// //     };
// //   }

// //   const url = new URL(
// //     "vendor/joining-fee",
// //     base.endsWith("/") ? base : `${base}/`,
// //   );
// //   url.searchParams.set("moduleId", moduleId);

// //   const headers: Record<string, string> = {
// //     Accept: "application/json",
// //   };

// //   if (process.env.JUERP_API_KEY) {
// //     headers["x-api-key"] = process.env.JUERP_API_KEY;
// //   }

// //   if (authHeader) {
// //     headers.Authorization = authHeader;
// //   }

// //   const controller = new AbortController();
// //   const timer = setTimeout(() => controller.abort(), 8000);

// //   try {
// //     const response = await fetch(url.toString(), {
// //       method: "GET",
// //       headers,
// //       cache: "no-store",
// //       signal: controller.signal,
// //     });

// //     // ERP not ready / not found → Free
// //     if (response.status === 404) {
// //       return {
// //         amountPaise: 0,
// //         required: false,
// //         source: "default",
// //       };
// //     }

// //     if (!response.ok) {
// //       console.error("[joining-fee] ERP responded", response.status);
// //       // Temporary: treat as Free instead of blocking
// //       return {
// //         amountPaise: 0,
// //         required: false,
// //         source: "default",
// //       };
// //     }

// //     const body: unknown = await response.json().catch(() => null);

// //     if (typeof body !== "object" || body === null) {
// //       return {
// //         amountPaise: 0,
// //         required: false,
// //         source: "default",
// //       };
// //     }

// //     const record = body as Record<string, unknown>;

// //     const amountPaise = toPaise(
// //       record.amountPaise ??
// //         record.joiningFeePaise ??
// //         record.feePaise ??
// //         record.amount_in_paise,
// //     );

// //     // No valid amount from ERP → Free
// //     if (amountPaise === null) {
// //       return {
// //         amountPaise: 0,
// //         required: false,
// //         source: "default",
// //       };
// //     }

// //     const required = record.required !== false && amountPaise > 0;

// //     return {
// //       amountPaise,
// //       required,
// //       source: "erp",
// //     };
// //   } catch (error) {
// //     console.error("[joining-fee] ERP request failed:", error);

// //     // Network / timeout / any error → Free (temporary rule)
// //     return {
// //       amountPaise: 0,
// //       required: false,
// //       source: "default",
// //     };
// //   } finally {
// //     clearTimeout(timer);
// //   }
// // }
















// import "server-only";

// export type JoiningFee = {
//   amountPaise: number;
//   required: boolean;
//   source: "erp" | "default";
// };

// const FREE_FEE: JoiningFee = {
//   amountPaise: 0,
//   required: false,
//   source: "default",
// };

// function toPaise(value: unknown): number | null {
//   if (typeof value === "string" && value.trim() !== "") {
//     const parsed = Number(value);
//     if (!Number.isFinite(parsed)) return null;
//     value = parsed;
//   }
//   if (typeof value !== "number" || !Number.isFinite(value)) return null;
//   const paise = Math.trunc(value);
//   return Number.isSafeInteger(paise) && paise >= 0 ? paise : null;
// }

// function asRecord(value: unknown): Record<string, unknown> | null {
//   if (typeof value !== "object" || value === null || Array.isArray(value)) {
//     return null;
//   }
//   return value as Record<string, unknown>;
// }

// function isExplicitlyUndefined(record: Record<string, unknown>): boolean {
//   if (
//     record.defined === false ||
//     record.configured === false ||
//     record.feeDefined === false ||
//     record.exists === false
//   ) {
//     return true;
//   }
//   const status = String(record.status ?? record.code ?? "")
//     .trim()
//     .toUpperCase()
//     .replace(/[\s-]+/g, "_");
//   return (
//     status === "NOT_DEFINED" ||
//     status === "UNDEFINED" ||
//     status === "NOT_CONFIGURED" ||
//     status === "NOT_FOUND"
//   );
// }

// function readAmount(record: Record<string, unknown>): number | null {
//   const nested =
//     asRecord(record.data) ??
//     asRecord(record.result) ??
//     asRecord(record.fee) ??
//     asRecord(record.joiningFee);
//   const source = nested ?? record;
//   if (isExplicitlyUndefined(record) || (nested !== null && isExplicitlyUndefined(nested))) {
//     return 0;
//   }
//   return toPaise(
//     source.amountPaise ??
//       source.joiningFeePaise ??
//       source.feePaise ??
//       source.amount_in_paise ??
//       record.amountPaise ??
//       record.joiningFeePaise ??
//       record.feePaise ??
//       record.amount_in_paise,
//   );
// }

// export async function resolveJoiningFee(
//   moduleId: string,
//   authHeader: string | null,
// ): Promise<JoiningFee> {
//   try {
//     const base = process.env.JUERP_API_BASE_URL?.trim();
//     if (!base) return FREE_FEE;

//     let url: URL;
//     try {
//       url = new URL("vendor/joining-fee", base.endsWith("/") ? base : `${base}/`);
//     } catch (error) {
//       console.error("[joining-fee] JUERP_API_BASE_URL is invalid:", error);
//       return FREE_FEE;
//     }
//     url.searchParams.set("moduleId", moduleId);

//     const headers: Record<string, string> = { Accept: "application/json" };
//     if (process.env.JUERP_API_KEY) headers["x-api-key"] = process.env.JUERP_API_KEY;
//     if (authHeader) headers.Authorization = authHeader;

//     const controller = new AbortController();
//     const timer = setTimeout(() => controller.abort(), 8000);
//     try {
//       const response = await fetch(url.toString(), {
//         method: "GET",
//         headers,
//         cache: "no-store",
//         signal: controller.signal,
//       });

//       if (response.status === 404 || response.status === 204) return FREE_FEE;

//       const body: unknown = await response.json().catch(() => null);
//       const record = asRecord(body);

//       if (!response.ok || !record || isExplicitlyUndefined(record)) {
//         console.error("[joining-fee] ERP has no fee", response.status, moduleId);
//         return FREE_FEE;
//       }

//       const amountPaise = readAmount(record);
//       if (amountPaise === null || amountPaise <= 0) return FREE_FEE;

//       const nested = asRecord(record.data) ?? asRecord(record.result);
//       const requiredFlag = nested?.required ?? record.required;
//       return {
//         amountPaise,
//         required: requiredFlag !== false,
//         source: "erp",
//       };
//     } finally {
//       clearTimeout(timer);
//     }
//   } catch (error) {
//     console.error("[joining-fee] ERP request failed:", error);
//     return FREE_FEE;
//   }
// }












// import "server-only";
// import { adminDb } from "@/lib/server/firebase-admin";

// export type JoiningFee = {
//   amountPaise: number;
//   required: boolean;
//   source: "erp" | "default";
// };

// const FREE_FEE: JoiningFee = {
//   amountPaise: 0,
//   required: false,
//   source: "default",
// };

// export async function resolveJoiningFee(
//   moduleId: string,
//   _authHeader: string | null,
// ): Promise<JoiningFee> {
//   try {
//     const snap = await adminDb().collection("vendor_joining_fee_config").doc(moduleId).get();
//     if (!snap.exists || snap.data()?.enabled === false) return FREE_FEE;
//     const amountPaise = Number(snap.data()?.amountPaise ?? 0);
//     if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) return FREE_FEE;
//     return { amountPaise, required: true, source: "erp" };
//   } catch (error) {
//     console.error("[joining-fee] Firestore read failed:", error);
//     return FREE_FEE;
//   }
// }


















import "server-only";
import { adminDb } from "@/lib/server/firebase-admin";
import { ApiError } from "@/lib/server/api";

export type JoiningFee = {
  amountPaise: number;
  required: boolean;
  source: "erp";
};

export async function resolveJoiningFee(
  moduleId: string,
  _authHeader: string | null,
): Promise<JoiningFee> {
  const snap = await adminDb().collection("vendor_joining_fee_config").doc(moduleId).get();
  const amountPaise = Math.trunc(Number(snap.data()?.amountPaise ?? 0));
  if (!snap.exists || snap.data()?.enabled === false || !Number.isSafeInteger(amountPaise) || amountPaise < 100) {
    throw new ApiError(409, "The joining fee is not configured for this module.");
  }
  return { amountPaise, required: true, source: "erp" };
}
