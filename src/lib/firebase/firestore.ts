// "use client";

// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   getDoc,
//   getDocs,
//   onSnapshot,
//   query,
//   serverTimestamp,
//   setDoc,
//   updateDoc,
//   where,
//   type DocumentData,
//   type QueryConstraint,
//   type Unsubscribe,
// } from "firebase/firestore";
// import { auth, db } from "@/lib/firebase/config";
// import { SESSION_KEYS } from "@/lib/onboarding/flow";
// export type FirestoreRecord = {
//   id: string;
//   [key: string]: unknown;
// };

// export type VendorScopedRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   [key: string]: unknown;
// };

// /**
//  * Returns the current vendor application ID from session storage.
//  * This is a convenience lookup, not an authorization check.
//  * The server and Firestore rules must independently verify ownership.
//  */
// export function getStoredApplicationId(): string | null {
//   if (typeof window === "undefined") return null;

//   return (
//     window.sessionStorage.getItem("vendorApplicationId") ||
//     window.sessionStorage.getItem("applicationId")
//   );
// }

// /**
//  * Stores the currently selected vendor application ID.
//  */
// export function setStoredApplicationId(applicationId: string): void {
//   if (typeof window === "undefined") {
//     throw new Error("Application selection is only available in the browser.");
//   }

//   const value = applicationId.trim();

//   if (!value) {
//     throw new Error("Application ID cannot be empty.");
//   }

//   window.sessionStorage.setItem("vendorApplicationId", value);
//   window.sessionStorage.setItem("applicationId", value);
// }

// /**
//  * Removes the selected vendor application ID from session storage.
//  */
// export function clearStoredApplicationId(): void {
//   if (typeof window === "undefined") return;

//   window.sessionStorage.removeItem("vendorApplicationId");
//   window.sessionStorage.removeItem("applicationId");
//   window.sessionStorage.removeItem("vendorSelectedModule");
// }

// /**
//  * Reads one document from a Firestore collection.
//  */
// export async function getDocument<T extends DocumentData = DocumentData>(
//   collectionName: string,
//   documentId: string,
// ): Promise<(T & { id: string }) | null> {
//   if (!collectionName.trim() || !documentId.trim()) {
//     throw new Error("Collection name and document ID are required.");
//   }

//   const snapshot = await getDoc(doc(db, collectionName, documentId));

//   if (!snapshot.exists()) return null;

//   return {
//     ...(snapshot.data() as T),
//     id: snapshot.id,
//   };
// }

// /**
//  * Adds a new document with createdAt and updatedAt timestamps.
//  */
// export async function createDocument(
//   collectionName: string,
//   data: Record<string, unknown>,
// ): Promise<string> {
//   if (!collectionName.trim()) {
//     throw new Error("Collection name is required.");
//   }

//   const result = await addDoc(collection(db, collectionName), {
//     ...data,
//     createdAt: serverTimestamp(),
//     updatedAt: serverTimestamp(),
//   });

//   return result.id;
// }

// /**
//  * Creates or replaces a document with the supplied ID.
//  * Use merge=true to retain fields that are not included in the new data.
//  */
// export async function saveDocument(
//   collectionName: string,
//   documentId: string,
//   data: Record<string, unknown>,
//   merge = true,
// ): Promise<void> {
//   if (!collectionName.trim() || !documentId.trim()) {
//     throw new Error("Collection name and document ID are required.");
//   }

//   await setDoc(
//     doc(db, collectionName, documentId),
//     {
//       ...data,
//       updatedAt: serverTimestamp(),
//     },
//     { merge },
//   );
// }

// /**
//  * Updates an existing document.
//  * Firestore Security Rules must validate ownership and allowed fields.
//  */
// export async function updateDocument(
//   collectionName: string,
//   documentId: string,
//   data: Record<string, unknown>,
// ): Promise<void> {
//   if (!collectionName.trim() || !documentId.trim()) {
//     throw new Error("Collection name and document ID are required.");
//   }

//   await updateDoc(doc(db, collectionName, documentId), {
//     ...data,
//     updatedAt: serverTimestamp(),
//   });
// }

// /**
//  * Deletes a document.
//  * This helper does not bypass Firestore Security Rules.
//  */
// export async function removeDocument(
//   collectionName: string,
//   documentId: string,
// ): Promise<void> {
//   if (!collectionName.trim() || !documentId.trim()) {
//     throw new Error("Collection name and document ID are required.");
//   }

//   await deleteDoc(doc(db, collectionName, documentId));
// }

// /**
//  * Retrieves documents matching the supplied Firestore query constraints.
//  */
// export async function getDocuments<T extends DocumentData = DocumentData>(
//   collectionName: string,
//   constraints: QueryConstraint[] = [],
// ): Promise<Array<T & { id: string }>> {
//   if (!collectionName.trim()) {
//     throw new Error("Collection name is required.");
//   }

//   const collectionRef = collection(db, collectionName);
//   const queryRef =
//     constraints.length > 0
//       ? query(collectionRef, ...constraints)
//       : query(collectionRef);

//   const snapshot = await getDocs(queryRef);

//   return snapshot.docs.map((item) => ({
//     ...(item.data() as T),
//     id: item.id,
//   }));
// }

// /**
//  * Subscribes to a single document and returns an unsubscribe function.
//  */
// export function subscribeToDocument<T extends DocumentData = DocumentData>(
//   collectionName: string,
//   documentId: string,
//   callback: (document: (T & { id: string }) | null) => void,
//   onError?: (error: Error) => void,
// ): Unsubscribe {
//   if (!collectionName.trim() || !documentId.trim()) {
//     throw new Error("Collection name and document ID are required.");
//   }

//   return onSnapshot(
//     doc(db, collectionName, documentId),
//     (snapshot) => {
//       if (!snapshot.exists()) {
//         callback(null);
//         return;
//       }

//       callback({
//         ...(snapshot.data() as T),
//         id: snapshot.id,
//       });
//     },
//     (error) => onError?.(error),
//   );
// }

// /**
//  * Subscribes to a collection query and returns an unsubscribe function.
//  */
// export function subscribeToCollection<T extends DocumentData = DocumentData>(
//   collectionName: string,
//   constraints: QueryConstraint[],
//   callback: (documents: Array<T & { id: string }>) => void,
//   onError?: (error: Error) => void,
// ): Unsubscribe {
//   if (!collectionName.trim()) {
//     throw new Error("Collection name is required.");
//   }

//   const collectionRef = collection(db, collectionName);
//   const queryRef =
//     constraints.length > 0
//       ? query(collectionRef, ...constraints)
//       : query(collectionRef);

//   return onSnapshot(
//     queryRef,
//     (snapshot) => {
//       callback(
//         snapshot.docs.map((item) => ({
//           ...(item.data() as T),
//           id: item.id,
//         })),
//       );
//     },
//     (error) => onError?.(error),
//   );
// }

// /**
//  * Subscribes to documents for the current vendor application.
//  *
//  * The collection must store applicationId and ownerUid on each document.
//  * The ownerUid query reduces accidental cross-vendor data display, while
//  * Firestore Security Rules remain responsible for enforcing access.
//  */
// export function subscribeToVendorCollection<
//   T extends DocumentData = DocumentData,
// >(
//   collectionName: string,
//   applicationId: string,
//   callback: (documents: Array<T & { id: string }>) => void,
//   onError?: (error: Error) => void,
// ): Unsubscribe {
//   const user = auth.currentUser;

//   if (!user) {
//     throw new Error("Please sign in to access vendor data.");
//   }

//   if (!applicationId.trim()) {
//     throw new Error("Vendor application ID is required.");
//   }

//   return subscribeToCollection<T>(
//     collectionName,
//     [
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//     ],
//     callback,
//     onError,
//   );
// }

// /**
//  * Convenience query constraint for vendor-owned records.
//  * Always combine it with collection-specific constraints where necessary.
//  */
// export function vendorOwnerConstraint() {
//   const user = auth.currentUser;

//   if (!user) {
//     throw new Error("Please sign in to access vendor data.");
//   }

//   return where("ownerUid", "==", user.uid);
// }




















"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QueryConstraint,
  type Unsubscribe,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { SESSION_KEYS } from "@/lib/onboarding/flow";

export type FirestoreRecord = {
  id: string;
  [key: string]: unknown;
};

export type VendorScopedRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  [key: string]: unknown;
};

export function getStoredApplicationId(): string | null {
  if (typeof window === "undefined") return null;

  return window.sessionStorage.getItem(SESSION_KEYS.applicationId);
}

export function setStoredApplicationId(applicationId: string): void {
  if (typeof window === "undefined") {
    throw new Error("Application selection is only available in the browser.");
  }

  const value = applicationId.trim();

  if (!value) {
    throw new Error("Application ID cannot be empty.");
  }

  window.sessionStorage.setItem(SESSION_KEYS.applicationId, value);
}

export function clearStoredApplicationId(): void {
  if (typeof window === "undefined") return;

  window.sessionStorage.removeItem(SESSION_KEYS.applicationId);
  window.sessionStorage.removeItem(SESSION_KEYS.moduleId);
}
/**
 * Reads one document from a Firestore collection.
 */
export async function getDocument<T extends DocumentData = DocumentData>(
  collectionName: string,
  documentId: string,
): Promise<(T & { id: string }) | null> {
  if (!collectionName.trim() || !documentId.trim()) {
    throw new Error("Collection name and document ID are required.");
  }

  const snapshot = await getDoc(doc(db, collectionName, documentId));

  if (!snapshot.exists()) return null;

  return {
    ...(snapshot.data() as T),
    id: snapshot.id,
  };
}

/**
 * Adds a new document with createdAt and updatedAt timestamps.
 */
export async function createDocument(
  collectionName: string,
  data: Record<string, unknown>,
): Promise<string> {
  if (!collectionName.trim()) {
    throw new Error("Collection name is required.");
  }

  const result = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return result.id;
}

/**
 * Creates or replaces a document with the supplied ID.
 * Use merge=true to retain fields that are not included in the new data.
 */
export async function saveDocument(
  collectionName: string,
  documentId: string,
  data: Record<string, unknown>,
  merge = true,
): Promise<void> {
  if (!collectionName.trim() || !documentId.trim()) {
    throw new Error("Collection name and document ID are required.");
  }

  await setDoc(
    doc(db, collectionName, documentId),
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge },
  );
}

/**
 * Updates an existing document.
 * Firestore Security Rules must validate ownership and allowed fields.
 */
export async function updateDocument(
  collectionName: string,
  documentId: string,
  data: Record<string, unknown>,
): Promise<void> {
  if (!collectionName.trim() || !documentId.trim()) {
    throw new Error("Collection name and document ID are required.");
  }

  await updateDoc(doc(db, collectionName, documentId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a document.
 * This helper does not bypass Firestore Security Rules.
 */
export async function removeDocument(
  collectionName: string,
  documentId: string,
): Promise<void> {
  if (!collectionName.trim() || !documentId.trim()) {
    throw new Error("Collection name and document ID are required.");
  }

  await deleteDoc(doc(db, collectionName, documentId));
}

/**
 * Retrieves documents matching the supplied Firestore query constraints.
 */
export async function getDocuments<T extends DocumentData = DocumentData>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
): Promise<Array<T & { id: string }>> {
  if (!collectionName.trim()) {
    throw new Error("Collection name is required.");
  }

  const collectionRef = collection(db, collectionName);
  const queryRef =
    constraints.length > 0
      ? query(collectionRef, ...constraints)
      : query(collectionRef);

  const snapshot = await getDocs(queryRef);

  return snapshot.docs.map((item) => ({
    ...(item.data() as T),
    id: item.id,
  }));
}

/**
 * Subscribes to a single document and returns an unsubscribe function.
 */
export function subscribeToDocument<T extends DocumentData = DocumentData>(
  collectionName: string,
  documentId: string,
  callback: (document: (T & { id: string }) | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  if (!collectionName.trim() || !documentId.trim()) {
    throw new Error("Collection name and document ID are required.");
  }

  return onSnapshot(
    doc(db, collectionName, documentId),
    (snapshot) => {
      if (!snapshot.exists()) {
        callback(null);
        return;
      }

      callback({
        ...(snapshot.data() as T),
        id: snapshot.id,
      });
    },
    (error) => onError?.(error),
  );
}

/**
 * Subscribes to a collection query and returns an unsubscribe function.
 */
export function subscribeToCollection<T extends DocumentData = DocumentData>(
  collectionName: string,
  constraints: QueryConstraint[],
  callback: (documents: Array<T & { id: string }>) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  if (!collectionName.trim()) {
    throw new Error("Collection name is required.");
  }

  const collectionRef = collection(db, collectionName);
  const queryRef =
    constraints.length > 0
      ? query(collectionRef, ...constraints)
      : query(collectionRef);

  return onSnapshot(
    queryRef,
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          ...(item.data() as T),
          id: item.id,
        })),
      );
    },
    (error) => onError?.(error),
  );
}

/**
 * Subscribes to documents for the current vendor application.
 *
 * The collection must store applicationId and ownerUid on each document.
 * The ownerUid query reduces accidental cross-vendor data display, while
 * Firestore Security Rules remain responsible for enforcing access.
 */
export function subscribeToVendorCollection<
  T extends DocumentData = DocumentData,
>(
  collectionName: string,
  applicationId: string,
  callback: (documents: Array<T & { id: string }>) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to access vendor data.");
  }

  if (!applicationId.trim()) {
    throw new Error("Vendor application ID is required.");
  }

  return subscribeToCollection<T>(
    collectionName,
    [
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid),
    ],
    callback,
    onError,
  );
}

/**
 * Convenience query constraint for vendor-owned records.
 * Always combine it with collection-specific constraints where necessary.
 */
export function vendorOwnerConstraint() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to access vendor data.");
  }

  return where("ownerUid", "==", user.uid);
}