// "use client";

// import {
//   createUserWithEmailAndPassword,
//   onAuthStateChanged,
//   sendEmailVerification,
//   sendPasswordResetEmail,
//   signInWithEmailAndPassword,
//   signOut,
//   updateProfile,
//   type User,
//   type Unsubscribe,
// } from "firebase/auth";
// import { auth } from "@/lib/firebase/config";

// export type AuthResult = {
//   user: User;
//   message: string;
// };

// function normalizeEmail(email: string): string {
//   return email.trim().toLowerCase();
// }

// function validateEmail(email: string): void {
//   const normalizedEmail = normalizeEmail(email);

//   if (!normalizedEmail) {
//     throw new Error("Email address is required.");
//   }

//   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
//     throw new Error("Enter a valid email address.");
//   }
// }

// function validatePassword(password: string): void {
//   if (!password) {
//     throw new Error("Password is required.");
//   }

//   if (password.length < 6) {
//     throw new Error("Password must contain at least 6 characters.");
//   }
// }

// /**
//  * Registers a user with Firebase email/password authentication.
//  * A verification email is sent after registration.
//  */
// export async function registerWithEmail(
//   email: string,
//   password: string,
//   displayName?: string,
// ): Promise<AuthResult> {
//   const normalizedEmail = normalizeEmail(email);

//   validateEmail(normalizedEmail);
//   validatePassword(password);

//   const name = displayName?.trim();

//   if (name && name.length > 100) {
//     throw new Error("Name cannot exceed 100 characters.");
//   }

//   const credential = await createUserWithEmailAndPassword(
//     auth,
//     normalizedEmail,
//     password,
//   );

//   try {
//     if (name) {
//       await updateProfile(credential.user, {
//         displayName: name,
//       });
//     }

//     await sendEmailVerification(credential.user);
//   } catch (error) {
//     // The Firebase account may already exist even if a follow-up action fails.
//     // Do not delete the account automatically because registration may have
//     // succeeded and the user may need to retry verification.
//     throw error;
//   }

//   return {
//     user: credential.user,
//     message: "Account created. Check your email for the verification link.",
//   };
// }

// /**
//  * Signs in an existing user using email and password.
//  */
// export async function loginWithEmail(
//   email: string,
//   password: string,
// ): Promise<AuthResult> {
//   const normalizedEmail = normalizeEmail(email);

//   validateEmail(normalizedEmail);
//   validatePassword(password);

//   const credential = await signInWithEmailAndPassword(
//     auth,
//     normalizedEmail,
//     password,
//   );

//   return {
//     user: credential.user,
//     message: "Signed in successfully.",
//   };
// }

// /**
//  * Sends a password reset email.
//  */
// export async function resetPassword(email: string): Promise<void> {
//   const normalizedEmail = normalizeEmail(email);

//   validateEmail(normalizedEmail);

//   await sendPasswordResetEmail(auth, normalizedEmail);
// }

// /**
//  * Resends the email verification link for the current user.
//  */
// export async function resendVerificationEmail(): Promise<void> {
//   const user = auth.currentUser;

//   if (!user) {
//     throw new Error("Please sign in before requesting email verification.");
//   }

//   if (user.emailVerified) {
//     throw new Error("Your email address is already verified.");
//   }

//   await sendEmailVerification(user);
// }

// /**
//  * Refreshes the current user's authentication token.
//  */
// export async function getCurrentIdToken(
//   forceRefresh = false,
// ): Promise<string> {
//   const user = auth.currentUser;

//   if (!user) {
//     throw new Error("You are not signed in.");
//   }

//   return user.getIdToken(forceRefresh);
// }

// /**
//  * Returns the current Firebase user, or null if signed out.
//  */
// export function getCurrentUser(): User | null {
//   return auth.currentUser;
// }

// /**
//  * Subscribes to authentication state changes.
//  * Always call the returned unsubscribe function when finished.
//  */
// export function subscribeToAuthState(
//   callback: (user: User | null) => void,
//   onError?: (error: Error) => void,
// ): Unsubscribe {
//   return onAuthStateChanged(
//     auth,
//     callback,
//     (error) => {
//       onError?.(error);
//     },
//   );
// }

// /**
//  * Signs out the current user.
//  */
// export async function logout(): Promise<void> {
//   await signOut(auth);
// }

// /**
//  * Convenience helper for checking the current user's email verification.
//  */
// export function isEmailVerified(): boolean {
//   return auth.currentUser?.emailVerified ?? false;
// }










"use client";

import {
  onAuthStateChanged,
  signOut,
  type User,
  type Unsubscribe,
} from "firebase/auth";

import { auth } from "@/lib/firebase/config";
import { clearApplicationSession } from "@/lib/onboarding/flow";

/** Returns a fresh ID token for server requests. */
export async function getCurrentIdToken(forceRefresh = false): Promise<string> {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    throw new Error("You are not signed in.");
  }

  return user.getIdToken(forceRefresh);
}

export function getCurrentUser(): User | null {
  return auth.currentUser;
}

/** Always call the returned function when you are done listening. */
export function subscribeToAuthState(
  callback: (user: User | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onAuthStateChanged(auth, callback, (error) => {
    onError?.(error);
  });
}

export async function logout(): Promise<void> {
  try {
    await signOut(auth);
  } finally {
    clearApplicationSession();
  }
}