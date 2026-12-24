// // import {
// //   collection,
// //   doc,
// //   getDoc,
// //   getDocs,
// //   query,
// //   where,
// // } from "firebase/firestore";

// // import { auth, db } from "@/lib/firebase/config";
// // import { ONBOARDING_ROUTES } from "@/lib/constants/routes";

// // export type ApplicationData = Record<string, unknown>;

// // export const SESSION_KEYS = {
// //   applicationId: "juvendor_application_id",
// //   moduleId: "juvendor_selected_module",
// //   paymentOrderId: "juvendor_cashfree_order_id",
// //   paymentSession: "juvendor_cashfree_session",
// //   devPreview: "juvendor_dev_preview",
// // } as const;

// // const EDITABLE_STATUSES = ["DRAFT", "REJECTED"] as const;

// // const STATUS_PRIORITY: Record<string, number> = {
// //   ACTIVE: 5,
// //   PENDING: 4,
// //   SUBMITTED: 3,
// //   REJECTED: 2,
// //   DRAFT: 1,
// //   SUSPENDED: 0,
// // };

// // export function getVendorStatus(data: ApplicationData): string {
// //   return String(data.vendorStatus ?? "DRAFT").toUpperCase();
// // }

// // export function rememberApplication(
// //   applicationId: string,
// //   moduleId: string,
// // ): void {
// //   sessionStorage.setItem(SESSION_KEYS.applicationId, applicationId);
// //   sessionStorage.setItem(SESSION_KEYS.moduleId, moduleId);
// //   sessionStorage.removeItem(SESSION_KEYS.devPreview);
// // }

// // export function clearApplicationSession(): void {
// //   sessionStorage.removeItem(SESSION_KEYS.applicationId);
// //   sessionStorage.removeItem(SESSION_KEYS.moduleId);
// //   sessionStorage.removeItem(SESSION_KEYS.paymentOrderId);
// //   sessionStorage.removeItem(SESSION_KEYS.paymentSession);
// //   sessionStorage.removeItem(SESSION_KEYS.devPreview);
// // }

// // export function getRouteForApplication(data: ApplicationData): string {
// //   const status = getVendorStatus(data);

// //   if (status === "ACTIVE") {
// //     return "/dashboard";
// //   }

// //   if (status !== "DRAFT") {
// //     return ONBOARDING_ROUTES.APPLICATION_STATUS;
// //   }

// //   if (data.joiningFeeStatus === "PAID" || data.joiningFeeStatus === "WAIVED") {
// //   return ONBOARDING_ROUTES.REVIEW;
// // }

// //   switch (String(data.onboardingStep ?? "PROFILE")) {
// //     case "BUSINESS":
// //       return ONBOARDING_ROUTES.BUSINESS;
// //     case "BANKING":
// //       return ONBOARDING_ROUTES.BANKING;
// //     case "DOCUMENTS":
// //       return ONBOARDING_ROUTES.DOCUMENTS;
// //     case "FEE_PAYMENT":
// //       return ONBOARDING_ROUTES.FEE_PAYMENT;
// //     case "PAYMENT_STATUS":
// //       return ONBOARDING_ROUTES.PAYMENT_STATUS;
// //     case "REVIEW":
// //       return ONBOARDING_ROUTES.REVIEW;
// //     default:
// //       return ONBOARDING_ROUTES.PROFILE;
// //   }
// // }

// // export async function waitForUser() {
// //   await auth.authStateReady();
// //   return auth.currentUser;
// // }

// // export async function findOwnedApplications(
// //   uid: string,
// // ): Promise<Array<{ id: string; data: ApplicationData }>> {
// //   const snapshot = await getDocs(
// //     query(collection(db, "vendors"), where("ownerUid", "==", uid)),
// //   );

// //   return snapshot.docs.map((item) => ({
// //     id: item.id,
// //     data: item.data() as ApplicationData,
// //   }));
// // }

// // export function pickPrimaryApplication(
// //   applications: Array<{ id: string; data: ApplicationData }>,
// // ): { id: string; data: ApplicationData } | null {
// //   if (applications.length === 0) {
// //     return null;
// //   }

// //   return [...applications].sort(
// //     (a, b) =>
// //       (STATUS_PRIORITY[getVendorStatus(b.data)] ?? 0) -
// //       (STATUS_PRIORITY[getVendorStatus(a.data)] ?? 0),
// //   )[0];
// // }

// // export type GuardResult =
// //   | {
// //       ok: true;
// //       applicationId: string;
// //       moduleId: string;
// //       uid: string;
// //       data: ApplicationData;
// //     }
// //   | { ok: false; redirectTo: string };

// // async function loadApplication(
// //   allowedStatuses: readonly string[] | null,
// // ): Promise<GuardResult> {
// //   const user = await waitForUser();

// //   if (!user) {
// //     return { ok: false, redirectTo: "/login" };
// //   }

// //   const applicationId = sessionStorage.getItem(SESSION_KEYS.applicationId);

// //   if (!applicationId) {
// //     return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
// //   }

// //   const snapshot = await getDoc(doc(db, "vendors", applicationId));

// //   if (!snapshot.exists() || snapshot.data().ownerUid !== user.uid) {
// //     return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
// //   }

// //   const data = snapshot.data() as ApplicationData;
// //   const status = getVendorStatus(data);

// //   if (allowedStatuses && !allowedStatuses.includes(status)) {
// //     return { ok: false, redirectTo: getRouteForApplication(data) };
// //   }

// //   const moduleId =
// //     typeof data.selectedModule === "string" ? data.selectedModule : "";

// //   if (!moduleId) {
// //     return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
// //   }

// //   sessionStorage.setItem(SESSION_KEYS.moduleId, moduleId);

// //   return {
// //     ok: true,
// //     applicationId,
// //     moduleId,
// //     uid: user.uid,
// //     data,
// //   };
// // }

// // /** Onboarding pages: only DRAFT or REJECTED applications may be edited. */
// // export function loadEditableApplication(): Promise<GuardResult> {
// //   return loadApplication(EDITABLE_STATUSES);
// // }

// // /** Any status, owner only. */
// // export function loadOwnedApplication(): Promise<GuardResult> {
// //   return loadApplication(null);
// // }









// import {
//   collection,
//   doc,
//   getDoc,
//   getDocs,
//   query,
//   where,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";

// export type ApplicationData = Record<string, unknown>;

// export const SESSION_KEYS = {
//   applicationId: "juvendor_application_id",
//   moduleId: "juvendor_selected_module",
//   paymentOrderId: "juvendor_cashfree_order_id",
//   paymentSession: "juvendor_cashfree_session",
//   devPreview: "juvendor_dev_preview",
// } as const;

// const EDITABLE_STATUSES = ["DRAFT", "REJECTED"] as const;

// const STATUS_PRIORITY: Record<string, number> = {
//   ACTIVE: 5,
//   PENDING: 4,
//   SUBMITTED: 3,
//   REJECTED: 2,
//   DRAFT: 1,
//   SUSPENDED: 0,
// };

// export function getVendorStatus(data: ApplicationData): string {
//   return String(data.vendorStatus ?? "DRAFT").toUpperCase();
// }

// export function rememberApplication(
//   applicationId: string,
//   moduleId: string,
// ): void {
//   sessionStorage.setItem(SESSION_KEYS.applicationId, applicationId);
//   sessionStorage.setItem(SESSION_KEYS.moduleId, moduleId);
//   sessionStorage.removeItem(SESSION_KEYS.devPreview);
// }

// export function clearApplicationSession(): void {
//   sessionStorage.removeItem(SESSION_KEYS.applicationId);
//   sessionStorage.removeItem(SESSION_KEYS.moduleId);
//   sessionStorage.removeItem(SESSION_KEYS.paymentOrderId);
//   sessionStorage.removeItem(SESSION_KEYS.paymentSession);
//   sessionStorage.removeItem(SESSION_KEYS.devPreview);
// }

// export function getRouteForApplication(data: ApplicationData): string {
//   const status = getVendorStatus(data);

//   if (status === "ACTIVE") {
//     return "/dashboard";
//   }

//   if (status !== "DRAFT") {
//     return ONBOARDING_ROUTES.APPLICATION_STATUS;
//   }

//   if (data.joiningFeeStatus === "PAID" || data.joiningFeeStatus === "WAIVED") {
//     return ONBOARDING_ROUTES.REVIEW;
//   }

//   switch (String(data.onboardingStep ?? "PROFILE")) {
//     case "BUSINESS":
//       return ONBOARDING_ROUTES.BUSINESS;
//     case "BANKING":
//       return ONBOARDING_ROUTES.BANKING;
//     case "DOCUMENTS":
//       return ONBOARDING_ROUTES.DOCUMENTS;
//     case "FEE_PAYMENT":
//       return ONBOARDING_ROUTES.FEE_PAYMENT;
//     case "PAYMENT_STATUS":
//       return ONBOARDING_ROUTES.PAYMENT_STATUS;
//     case "REVIEW":
//       return ONBOARDING_ROUTES.REVIEW;
//     default:
//       return ONBOARDING_ROUTES.PROFILE;
//   }
// }

// export async function waitForUser() {
//   await auth.authStateReady();
//   return auth.currentUser;
// }

// export async function findOwnedApplications(
//   uid: string,
// ): Promise<Array<{ id: string; data: ApplicationData }>> {
//   const snapshot = await getDocs(
//     query(collection(db, "vendors"), where("ownerUid", "==", uid)),
//   );

//   return snapshot.docs.map((item) => ({
//     id: item.id,
//     data: item.data() as ApplicationData,
//   }));
// }

// export function pickPrimaryApplication(
//   applications: Array<{ id: string; data: ApplicationData }>,
// ): { id: string; data: ApplicationData } | null {
//   if (applications.length === 0) {
//     return null;
//   }

//   return [...applications].sort(
//     (a, b) =>
//       (STATUS_PRIORITY[getVendorStatus(b.data)] ?? 0) -
//       (STATUS_PRIORITY[getVendorStatus(a.data)] ?? 0),
//   )[0];
// }

// export type GuardResult =
//   | {
//       ok: true;
//       applicationId: string;
//       moduleId: string;
//       uid: string;
//       data: ApplicationData;
//     }
//   | { ok: false; redirectTo: string };

// async function loadApplication(
//   allowedStatuses: readonly string[] | null,
// ): Promise<GuardResult> {
//   const user = await waitForUser();

//   if (!user) {
//     return { ok: false, redirectTo: "/login" };
//   }

//   let applicationId = sessionStorage.getItem(SESSION_KEYS.applicationId);

//   if (!applicationId) {
//     const draft = loadDraft();
//     if (draft?.moduleId) {
//       return {
//         ok: true,
//         applicationId: "",
//         moduleId: draft.moduleId,
//         uid: user.uid,
//         data: {
//           ...draft,
//           selectedModule: draft.moduleId,
//           moduleId: draft.moduleId,
//           vendorStatus: "DRAFT",
//         },
//       };
//     }

//     const primary = pickPrimaryApplication(await findOwnedApplications(user.uid));
//     if (!primary) return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
//     rememberApplication(primary.id, String(primary.data.selectedModule ?? ""));
//     applicationId = primary.id;
//   }

//   const snapshot = await getDoc(doc(db, "vendors", applicationId));

//   if (!snapshot.exists() || snapshot.data().ownerUid !== user.uid) {
//     return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
//   }

//   const data = snapshot.data() as ApplicationData;
//   const status = getVendorStatus(data);

//   if (allowedStatuses && !allowedStatuses.includes(status)) {
//     return { ok: false, redirectTo: getRouteForApplication(data) };
//   }

//   const moduleId =
//     typeof data.selectedModule === "string" ? data.selectedModule : "";

//   if (!moduleId) {
//     return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
//   }

//   sessionStorage.setItem(SESSION_KEYS.moduleId, moduleId);

//   return {
//     ok: true,
//     applicationId,
//     moduleId,
//     uid: user.uid,
//     data,
//   };
// }

// /** Onboarding pages: only DRAFT or REJECTED applications may be edited. */
// export function loadEditableApplication(): Promise<GuardResult> {
//   return loadApplication(EDITABLE_STATUSES);
// }

// /** Any status, owner only. */
// export function loadOwnedApplication(): Promise<GuardResult> {
//   return loadApplication(null);
// }

// export type ApplicationDraft = ApplicationData & { moduleId?: string };

// const DRAFT_STORAGE_KEYS = [
//   "juvendor_onboarding_draft",
//   "juvendor_application_draft",
//   "juvendor_draft",
// ] as const;

// export function loadDraft(): ApplicationDraft | null {
//   if (typeof window === "undefined") return null;

//   for (const storage of [sessionStorage, localStorage]) {
//     for (const key of DRAFT_STORAGE_KEYS) {
//       const raw = storage.getItem(key);
//       if (!raw) continue;

//       try {
//         const draft = JSON.parse(raw) as ApplicationDraft;
//         if (!draft || typeof draft !== "object") continue;

//         const moduleId =
//           typeof draft.moduleId === "string"
//             ? draft.moduleId
//             : typeof draft.selectedModule === "string"
//             ? draft.selectedModule
//             : "";

//         if (moduleId) return { ...draft, moduleId };
//       } catch {
//         // Ignore malformed draft data and try the remaining storage keys.
//       }
//     }
//   }

//   return null;
// }































































import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";

export type ApplicationData = Record<string, unknown>;

export const SESSION_KEYS = {
  applicationId: "juvendor_application_id",
  moduleId: "juvendor_selected_module",
  paymentOrderId: "juvendor_cashfree_order_id",
  paymentSession: "juvendor_cashfree_session",
  devPreview: "juvendor_dev_preview",
} as const;

const EDITABLE_STATUSES = ["DRAFT", "REJECTED"] as const;

const STATUS_PRIORITY: Record<string, number> = {
  ACTIVE: 5,
  PENDING: 4,
  SUBMITTED: 3,
  REJECTED: 2,
  DRAFT: 1,
  SUSPENDED: 0,
};

export function getVendorStatus(data: ApplicationData): string {
  return String(data.vendorStatus ?? "DRAFT").toUpperCase();
}

export function rememberApplication(
  applicationId: string,
  moduleId: string,
): void {
  sessionStorage.setItem(SESSION_KEYS.applicationId, applicationId);
  sessionStorage.setItem(SESSION_KEYS.moduleId, moduleId);
  sessionStorage.removeItem(SESSION_KEYS.devPreview);
}

export function clearApplicationSession(): void {
  sessionStorage.removeItem(SESSION_KEYS.applicationId);
  sessionStorage.removeItem(SESSION_KEYS.moduleId);
  sessionStorage.removeItem(SESSION_KEYS.paymentOrderId);
  sessionStorage.removeItem(SESSION_KEYS.paymentSession);
  sessionStorage.removeItem(SESSION_KEYS.devPreview);
}

export function getRouteForApplication(data: ApplicationData): string {
  const status = getVendorStatus(data);

  if (status === "ACTIVE") {
    return "/dashboard";
  }

  if (status !== "DRAFT" && status !== "REJECTED") {
    return ONBOARDING_ROUTES.APPLICATION_STATUS;
  }

  if (data.joiningFeeStatus === "PAID") {
    return ONBOARDING_ROUTES.REVIEW;
  }

  switch (String(data.onboardingStep ?? "PROFILE")) {
    case "BUSINESS":
      return ONBOARDING_ROUTES.BUSINESS;
    case "BANKING":
      return ONBOARDING_ROUTES.BANKING;
    case "DOCUMENTS":
      return ONBOARDING_ROUTES.DOCUMENTS;
    case "FEE_PAYMENT":
    case "PAYMENT_STATUS":
    case "REVIEW":
      return ONBOARDING_ROUTES.FEE_PAYMENT;
    default:
      return ONBOARDING_ROUTES.PROFILE;
  }
}

export async function waitForUser() {
  await auth.authStateReady();
  return auth.currentUser;
}

export async function findOwnedApplications(
  uid: string,
): Promise<Array<{ id: string; data: ApplicationData }>> {
  const snapshot = await getDocs(
    query(collection(db, "vendors"), where("ownerUid", "==", uid)),
  );

  return snapshot.docs.map((item) => ({
    id: item.id,
    data: item.data() as ApplicationData,
  }));
}

export function pickPrimaryApplication(
  applications: Array<{ id: string; data: ApplicationData }>,
): { id: string; data: ApplicationData } | null {
  if (applications.length === 0) {
    return null;
  }

  return [...applications].sort(
    (a, b) =>
      (STATUS_PRIORITY[getVendorStatus(b.data)] ?? 0) -
      (STATUS_PRIORITY[getVendorStatus(a.data)] ?? 0),
  )[0];
}

export type GuardResult =
  | {
      ok: true;
      applicationId: string;
      moduleId: string;
      uid: string;
      data: ApplicationData;
    }
  | { ok: false; redirectTo: string };

async function loadApplication(
  allowedStatuses: readonly string[] | null,
): Promise<GuardResult> {
  const user = await waitForUser();

  if (!user) {
    return { ok: false, redirectTo: "/login" };
  }

  let applicationId = sessionStorage.getItem(SESSION_KEYS.applicationId);

  if (!applicationId) {
    const draft = loadDraft();
    if (draft?.moduleId) {
      return {
        ok: true,
        applicationId: "",
        moduleId: draft.moduleId,
        uid: user.uid,
        data: {
          ...draft,
          selectedModule: draft.moduleId,
          moduleId: draft.moduleId,
          vendorStatus: "DRAFT",
        },
      };
    }

    const primary = pickPrimaryApplication(await findOwnedApplications(user.uid));
    if (!primary) return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
    rememberApplication(primary.id, String(primary.data.selectedModule ?? ""));
    applicationId = primary.id;
  }

  const snapshot = await getDoc(doc(db, "vendors", applicationId));

  if (!snapshot.exists() || snapshot.data().ownerUid !== user.uid) {
    return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
  }

  const data = snapshot.data() as ApplicationData;
  const status = getVendorStatus(data);

  if (allowedStatuses && !allowedStatuses.includes(status)) {
    return { ok: false, redirectTo: getRouteForApplication(data) };
  }

  const moduleId =
    typeof data.selectedModule === "string" ? data.selectedModule : "";

  if (!moduleId) {
    return { ok: false, redirectTo: ONBOARDING_ROUTES.MODULES };
  }

  sessionStorage.setItem(SESSION_KEYS.moduleId, moduleId);

  return {
    ok: true,
    applicationId,
    moduleId,
    uid: user.uid,
    data,
  };
}

/** Onboarding pages: only DRAFT or REJECTED applications may be edited. */
export function loadEditableApplication(): Promise<GuardResult> {
  return loadApplication(EDITABLE_STATUSES);
}

/** Any status, owner only. */
export function loadOwnedApplication(): Promise<GuardResult> {
  return loadApplication(null);
}

export type ApplicationDraft = ApplicationData & { moduleId?: string };

const DRAFT_STORAGE_KEYS = [
  "juvendor_onboarding_draft",
  "juvendor_application_draft",
  "juvendor_draft",
] as const;

export function loadDraft(): ApplicationDraft | null {
  if (typeof window === "undefined") return null;

  for (const storage of [sessionStorage, localStorage]) {
    for (const key of DRAFT_STORAGE_KEYS) {
      const raw = storage.getItem(key);
      if (!raw) continue;

      try {
        const draft = JSON.parse(raw) as ApplicationDraft;
        if (!draft || typeof draft !== "object") continue;

        const moduleId =
          typeof draft.moduleId === "string"
            ? draft.moduleId
            : typeof draft.selectedModule === "string"
            ? draft.selectedModule
            : "";

        if (moduleId) return { ...draft, moduleId };
      } catch {
        // Ignore malformed draft data and try the remaining storage keys.
      }
    }
  }

  return null;
}
