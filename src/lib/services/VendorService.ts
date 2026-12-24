// import {
//   collection,
//   doc,
//   getDoc,
//   onSnapshot,
//   serverTimestamp,
//   setDoc,
//   updateDoc,
//   type Unsubscribe,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";

// export type VendorModule =
//   | "FOOD"
//   | "MART"
//   | "PHARMACY"
//   | "SHOPPING"
//   | "STAY"
//   | "HOME_SERVICES";

// export type VendorStatus =
//   | "DRAFT"
//   | "SUBMITTED"
//   | "PENDING"
//   | "ACTIVE"
//   | "REJECTED"
//   | "SUSPENDED";

// export interface VendorApplication {
//   vendorId: string;
//   ownerUid: string;
//   selectedModule: VendorModule;
//   moduleId: VendorModule;
//   vendorStatus: VendorStatus;
//   accountStatus: "ACTIVE" | "INACTIVE" | "SUSPENDED";
//   onboardingStep?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   businessName?: string;
//   businessType?: string;
//   address?: string;
//   city?: string;
//   stateName?: string;
//   pincode?: string;
//   description?: string;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   [key: string]: unknown;
// }

// export interface VendorProfileUpdate {
//   fullName?: string;
//   phone?: string;
//   businessName?: string;
//   businessType?: string;
//   address?: string;
//   city?: string;
//   stateName?: string;
//   pincode?: string;
//   description?: string;
// }

// const VENDOR_COLLECTION = "vendors";

// const VALID_MODULES: VendorModule[] = [
//   "FOOD",
//   "MART",
//   "PHARMACY",
//   "SHOPPING",
//   "STAY",
//   "HOME_SERVICES",
// ];

// function requireUserUid(): string {
//   const uid = auth.currentUser?.uid;

//   if (!uid) {
//     throw new Error("You must be signed in to continue.");
//   }

//   return uid;
// }

// function validateApplicationId(applicationId: string): void {
//   if (!applicationId || !applicationId.trim()) {
//     throw new Error("A valid application ID is required.");
//   }
// }

// function validateModule(moduleId: VendorModule): void {
//   if (!VALID_MODULES.includes(moduleId)) {
//     throw new Error("Invalid vendor module.");
//   }
// }

// function validateText(
//   value: string | undefined,
//   fieldName: string,
//   maxLength = 200,
// ): void {
//   if (value !== undefined && value.length > maxLength) {
//     throw new Error(`${fieldName} must be ${maxLength} characters or fewer.`);
//   }
// }

// export const VendorService = {
//   async getApplication(
//     applicationId: string,
//   ): Promise<VendorApplication> {
//     const uid = requireUserUid();
//     validateApplicationId(applicationId);

//     const snapshot = await getDoc(
//       doc(db, VENDOR_COLLECTION, applicationId),
//     );

//     if (!snapshot.exists()) {
//       throw new Error("Vendor application not found.");
//     }

//     const data = snapshot.data() as VendorApplication;

//     if (data.ownerUid !== uid) {
//       throw new Error("You do not have access to this application.");
//     }

//     return data;
//   },

//   async createDraft(
//     moduleId: VendorModule,
//   ): Promise<string> {
//     const uid = requireUserUid();
//     validateModule(moduleId);

//     // A stable ID prevents accidental creation of multiple drafts
//     // for the same user and module.
//     const applicationId = `${uid}_${moduleId}`;
//     const applicationRef = doc(
//       db,
//       VENDOR_COLLECTION,
//       applicationId,
//     );

//     const existing = await getDoc(applicationRef);

//     if (existing.exists()) {
//       const data = existing.data();

//       if (data.ownerUid !== uid) {
//         throw new Error("Application ownership could not be verified.");
//       }

//       if (data.selectedModule !== moduleId) {
//         throw new Error("This application belongs to a different module.");
//       }

//       return applicationId;
//     }

//     await setDoc(applicationRef, {
//       vendorId: applicationId,
//       ownerUid: uid,
//       selectedModule: moduleId,
//       moduleId,
//       vendorStatus: "DRAFT",
//       accountStatus: "INACTIVE",
//       onboardingStep: "PROFILE",
//       createdAt: serverTimestamp(),
//       updatedAt: serverTimestamp(),
//     });

//     return applicationId;
//   },

//   async updateProfile(
//     applicationId: string,
//     updates: VendorProfileUpdate,
//   ): Promise<void> {
//     const uid = requireUserUid();
//     validateApplicationId(applicationId);

//     const allowedFields: (keyof VendorProfileUpdate)[] = [
//       "fullName",
//       "phone",
//       "businessName",
//       "businessType",
//       "address",
//       "city",
//       "stateName",
//       "pincode",
//       "description",
//     ];

//     const safeUpdates: Record<string, unknown> = {};

//     for (const field of allowedFields) {
//       const value = updates[field];

//       if (value !== undefined) {
//         validateText(
//           value,
//           field,
//           field === "description" ? 2000 : 200,
//         );

//         safeUpdates[field] = value.trim();
//       }
//     }

//     if (Object.keys(safeUpdates).length === 0) {
//       throw new Error("No profile changes were provided.");
//     }

//     const applicationRef = doc(
//       db,
//       VENDOR_COLLECTION,
//       applicationId,
//     );

//     const snapshot = await getDoc(applicationRef);

//     if (!snapshot.exists()) {
//       throw new Error("Vendor application not found.");
//     }

//     const current = snapshot.data();

//     if (current.ownerUid !== uid) {
//       throw new Error("You cannot update this application.");
//     }

//     if (current.vendorStatus !== "DRAFT" &&
//         current.vendorStatus !== "REJECTED") {
//       throw new Error(
//         "The profile cannot be edited in its current application status.",
//       );
//     }

//     await updateDoc(applicationRef, {
//       ...safeUpdates,
//       updatedAt: serverTimestamp(),
//     });
//   },

//   subscribeToApplication(
//     applicationId: string,
//     callback: (application: VendorApplication | null) => void,
//     onError?: (error: Error) => void,
//   ): Unsubscribe {
//     const uid = requireUserUid();
//     validateApplicationId(applicationId);

//     return onSnapshot(
//       doc(db, VENDOR_COLLECTION, applicationId),
//       (snapshot) => {
//         if (!snapshot.exists()) {
//           callback(null);
//           return;
//         }

//         const data = snapshot.data() as VendorApplication;

//         if (data.ownerUid !== uid) {
//           onError?.(
//             new Error("You do not have access to this application."),
//           );
//           return;
//         }

//         callback(data);
//       },
//       (error) => onError?.(error),
//     );
//   },

//   async getOwnedApplications(): Promise<
//     Array<VendorApplication & { applicationId: string }>
//   > {
//     const uid = requireUserUid();

//     // Keep this query aligned with your Firestore rules and indexes.
//     const { getDocs, query, where } = await import("firebase/firestore");

//     const snapshot = await getDocs(
//       query(
//         collection(db, VENDOR_COLLECTION),
//         where("ownerUid", "==", uid),
//       ),
//     );

//     return snapshot.docs.map((item) => ({
//       ...(item.data() as VendorApplication),
//       applicationId: item.id,
//     }));
//   },
// };




















import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/lib/firebase/config";
import { waitForUser } from "@/lib/onboarding/flow";
import {
  VENDOR_MODULE_IDS,
  type VendorModuleId,
} from "@/lib/constants/modules";
import type { VendorApplication, VendorStatus } from "@/types/vendor";

export type VendorModule = VendorModuleId;
export type { VendorApplication, VendorStatus };

export interface VendorProfileUpdate {
  fullName?: string;
  phone?: string;
  businessName?: string;
  businessType?: string;
  address?: string;
  city?: string;
  stateName?: string;
  pincode?: string;
  description?: string;
}

const VENDOR_COLLECTION = "vendors";

async function requireUserUid(): Promise<string> {
  const user = await waitForUser();

  if (!user) {
    throw new Error("You must be signed in to continue.");
  }

  return user.uid;
}

function validateApplicationId(applicationId: string): void {
  if (!applicationId || !applicationId.trim()) {
    throw new Error("A valid application ID is required.");
  }
}

function validateModule(moduleId: VendorModule): void {
  if (!VENDOR_MODULE_IDS.includes(moduleId)) {
    throw new Error("Invalid vendor module.");
  }
}

function validateText(
  value: string | undefined,
  fieldName: string,
  maxLength = 200,
): void {
  if (value !== undefined && value.length > maxLength) {
    throw new Error(`${fieldName} must be ${maxLength} characters or fewer.`);
  }
}

export const VendorService = {
  async getApplication(applicationId: string): Promise<VendorApplication> {
    const uid = await requireUserUid();
    validateApplicationId(applicationId);

    const snapshot = await getDoc(doc(db, VENDOR_COLLECTION, applicationId));

    if (!snapshot.exists()) {
      throw new Error("Vendor application not found.");
    }

    const data = snapshot.data() as VendorApplication;

    if (data.ownerUid !== uid) {
      throw new Error("You do not have access to this application.");
    }

    return data;
  },

  async createDraft(moduleId: VendorModule): Promise<string> {
    const uid = await requireUserUid();
    validateModule(moduleId);

    // A fixed ID stops duplicate drafts for the same user and module.
    const applicationId = `${uid}_${moduleId}`;
    const applicationRef = doc(db, VENDOR_COLLECTION, applicationId);
    const existing = await getDoc(applicationRef);

    if (existing.exists()) {
      const data = existing.data();

      if (data.ownerUid !== uid) {
        throw new Error("Application ownership could not be verified.");
      }

      if (data.selectedModule !== moduleId) {
        throw new Error("This application belongs to a different module.");
      }

      return applicationId;
    }

    await setDoc(applicationRef, {
      vendorId: applicationId,
      ownerUid: uid,
      selectedModule: moduleId,
      moduleId,
      vendorType: moduleId === "STAY" ? "HOTELS" : moduleId,
      modules: [moduleId === "STAY" ? "HOTELS" : moduleId],
      service: moduleId === "STAY" ? "HOTELS" : moduleId,
      status: "DRAFT",
      vendorStatus: "DRAFT",
      accountStatus: "INACTIVE",
      onboardingStep: "PROFILE",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return applicationId;
  },

  async updateProfile(
    applicationId: string,
    updates: VendorProfileUpdate,
  ): Promise<void> {
    const uid = await requireUserUid();
    validateApplicationId(applicationId);

    const allowedFields: (keyof VendorProfileUpdate)[] = [
      "fullName",
      "phone",
      "businessName",
      "businessType",
      "address",
      "city",
      "stateName",
      "pincode",
      "description",
    ];

    const safeUpdates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      const value = updates[field];

      if (value !== undefined) {
        validateText(value, field, field === "description" ? 2000 : 200);
        safeUpdates[field] = value.trim();
      }
    }

    if (Object.keys(safeUpdates).length === 0) {
      throw new Error("No profile changes were provided.");
    }

    const applicationRef = doc(db, VENDOR_COLLECTION, applicationId);
    const snapshot = await getDoc(applicationRef);

    if (!snapshot.exists()) {
      throw new Error("Vendor application not found.");
    }

    const current = snapshot.data();

    if (current.ownerUid !== uid) {
      throw new Error("You cannot update this application.");
    }

    if (
      current.vendorStatus !== "DRAFT" &&
      current.vendorStatus !== "REJECTED"
    ) {
      throw new Error(
        "The profile cannot be edited in its current application status.",
      );
    }

    await updateDoc(applicationRef, {
      ...safeUpdates,
      updatedAt: serverTimestamp(),
    });
  },

  async subscribeToApplication(
    applicationId: string,
    callback: (application: VendorApplication | null) => void,
    onError?: (error: Error) => void,
  ): Promise<Unsubscribe> {
    const uid = await requireUserUid();
    validateApplicationId(applicationId);

    return onSnapshot(
      doc(db, VENDOR_COLLECTION, applicationId),
      (snapshot) => {
        if (!snapshot.exists()) {
          callback(null);
          return;
        }

        const data = snapshot.data() as VendorApplication;

        if (data.ownerUid !== uid) {
          onError?.(new Error("You do not have access to this application."));
          return;
        }

        callback(data);
      },
      (error) => onError?.(error),
    );
  },

  async getOwnedApplications(): Promise<
    Array<VendorApplication & { applicationId: string }>
  > {
    const uid = await requireUserUid();

    const snapshot = await getDocs(
      query(collection(db, VENDOR_COLLECTION), where("ownerUid", "==", uid)),
    );

    return snapshot.docs.map((item) => ({
      ...(item.data() as VendorApplication),
      applicationId: item.id,
    }));
  },
};