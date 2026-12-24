
// "use client";

// import { create } from "zustand";
// import {
//   onAuthStateChanged,
//   signOut as firebaseSignOut,
//   type User,
//   type Unsubscribe,
// } from "firebase/auth";

// import { auth } from "@/lib/firebase/config";

// export interface VendorAuthUser {
//   uid: string;
//   email: string | null;
//   displayName: string | null;
//   phoneNumber: string | null;
//   photoURL: string | null;
//   emailVerified: boolean;
//   isAnonymous: boolean;
// }

// interface VendorAuthState {
//   user: VendorAuthUser | null;
//   firebaseUser: User | null;
//   isAuthenticated: boolean;
//   isInitializing: boolean;
//   isSigningOut: boolean;
//   authError: string | null;

//   setUser: (user: User | null) => void;
//   setInitializing: (value: boolean) => void;
//   setAuthError: (error: string | null) => void;
//   initialize: () => Unsubscribe;
//   signOut: () => Promise<void>;
//   reset: () => void;
// }

// function mapFirebaseUser(user: User | null): VendorAuthUser | null {
//   if (!user) {
//     return null;
//   }

//   return {
//     uid: user.uid,
//     email: user.email,
//     displayName: user.displayName,
//     phoneNumber: user.phoneNumber,
//     photoURL: user.photoURL,
//     emailVerified: user.emailVerified,
//     isAnonymous: user.isAnonymous,
//   };
// }

// function getErrorMessage(error: unknown): string {
//   if (error instanceof Error) {
//     return error.message;
//   }

//   return "An authentication error occurred.";
// }

// export const useVendorAuthStore = create<VendorAuthState>((set, get) => ({
//   user: null,
//   firebaseUser: null,
//   isAuthenticated: false,
//   isInitializing: true,
//   isSigningOut: false,
//   authError: null,

//   setUser: (firebaseUser) => {
//     set({
//       firebaseUser,
//       user: mapFirebaseUser(firebaseUser),
//       isAuthenticated: firebaseUser !== null,
//       isInitializing: false,
//       authError: null,
//     });
//   },

//   setInitializing: (value) => {
//     set({ isInitializing: value });
//   },

//   setAuthError: (error) => {
//     set({ authError: error });
//   },

//   initialize: () => {
//     set({
//       isInitializing: true,
//       authError: null,
//     });

//     return onAuthStateChanged(
//       auth,
//       (firebaseUser) => {
//         get().setUser(firebaseUser);
//       },
//       (error) => {
//         set({
//           user: null,
//           firebaseUser: null,
//           isAuthenticated: false,
//           isInitializing: false,
//           authError: getErrorMessage(error),
//         });
//       },
//     );
//   },

//   signOut: async () => {
//     set({
//       isSigningOut: true,
//       authError: null,
//     });

//     try {
//       await firebaseSignOut(auth);

//       set({
//         user: null,
//         firebaseUser: null,
//         isAuthenticated: false,
//         isInitializing: false,
//         isSigningOut: false,
//         authError: null,
//       });
//     } catch (error) {
//       const message = getErrorMessage(error);

//       set({
//         isSigningOut: false,
//         authError: message,
//       });

//       throw error;
//     }
//   },

//   reset: () => {
//     set({
//       user: null,
//       firebaseUser: null,
//       isAuthenticated: false,
//       isInitializing: false,
//       isSigningOut: false,
//       authError: null,
//     });
//   },
// }));

// /**
//  * Starts listening to Firebase authentication changes.
//  *
//  * Call this once from a client-side provider or root client component.
//  * Keep and invoke the returned unsubscribe function during cleanup.
//  */
// export function initializeVendorAuthStore(): Unsubscribe {
//   return useVendorAuthStore.getState().initialize();
// }

// /**
//  * Returns the currently authenticated Firebase UID, if available.
//  */
// export function getAuthenticatedVendorUid(): string | null {
//   return useVendorAuthStore.getState().user?.uid ?? null;
// }













"use client";

import { create } from "zustand";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
  type Unsubscribe,
} from "firebase/auth";

import { auth } from "@/lib/firebase/config";
import { clearApplicationSession } from "@/lib/onboarding/flow";

export interface VendorAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
}

interface VendorAuthState {
  user: VendorAuthUser | null;
  firebaseUser: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isSigningOut: boolean;
  authError: string | null;

  setUser: (user: User | null) => void;
  setInitializing: (value: boolean) => void;
  setAuthError: (error: string | null) => void;
  initialize: () => Unsubscribe;
  signOut: () => Promise<void>;
  reset: () => void;
}

function mapFirebaseUser(user: User | null): VendorAuthUser | null {
  if (!user) {
    return null;
  }

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    phoneNumber: user.phoneNumber,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
    isAnonymous: user.isAnonymous,
  };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "An authentication error occurred.";
}

export const useVendorAuthStore = create<VendorAuthState>((set, get) => ({
  user: null,
  firebaseUser: null,
  isAuthenticated: false,
  isInitializing: true,
  isSigningOut: false,
  authError: null,

  setUser: (firebaseUser) => {
    set({
      firebaseUser,
      user: mapFirebaseUser(firebaseUser),
      isAuthenticated: firebaseUser !== null,
      isInitializing: false,
      authError: null,
    });
  },

  setInitializing: (value) => {
    set({ isInitializing: value });
  },

  setAuthError: (error) => {
    set({ authError: error });
  },

  initialize: () => {
    set({
      isInitializing: true,
      authError: null,
    });

    return onAuthStateChanged(
      auth,
      (firebaseUser) => {
        get().setUser(firebaseUser);
      },
      (error) => {
        set({
          user: null,
          firebaseUser: null,
          isAuthenticated: false,
          isInitializing: false,
          authError: getErrorMessage(error),
        });
      },
    );
  },

  signOut: async () => {
    set({
      isSigningOut: true,
      authError: null,
    });

    try {
      await firebaseSignOut(auth);

      // Clears the saved application, payment order and developer preview.
      clearApplicationSession();

      set({
        user: null,
        firebaseUser: null,
        isAuthenticated: false,
        isInitializing: false,
        isSigningOut: false,
        authError: null,
      });
    } catch (error) {
      set({
        isSigningOut: false,
        authError: getErrorMessage(error),
      });

      throw error;
    }
  },

  reset: () => {
    set({
      user: null,
      firebaseUser: null,
      isAuthenticated: false,
      isInitializing: false,
      isSigningOut: false,
      authError: null,
    });
  },
}));

let activeUnsubscribe: Unsubscribe | null = null;

/** Starts the Firebase auth listener once for the whole app. */
export function ensureAuthListener(): void {
  if (typeof window === "undefined" || activeUnsubscribe) {
    return;
  }

  activeUnsubscribe = useVendorAuthStore.getState().initialize();
}

/** Kept for existing imports. Returns a function that stops the listener. */
export function initializeVendorAuthStore(): Unsubscribe {
  ensureAuthListener();

  return () => {
    activeUnsubscribe?.();
    activeUnsubscribe = null;
  };
}

export function getAuthenticatedVendorUid(): string | null {
  return useVendorAuthStore.getState().user?.uid ?? null;
}