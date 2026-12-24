// // // import "server-only";

// // // import {
// // //   cert,
// // //   getApp,
// // //   getApps,
// // //   initializeApp,
// // //   type App,
// // // } from "firebase-admin/app";
// // // import { getAuth } from "firebase-admin/auth";
// // // import { getFirestore } from "firebase-admin/firestore";

// // // // Created on first use, so the build does not need the secrets.
// // // function adminApp(): App {
// // //   if (getApps().length > 0) {
// // //     return getApp();
// // //   }

// // //   const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
// // //   const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
// // //   const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
// // //     /\\n/g,
// // //     "\n",
// // //   );

// // //   if (!projectId || !clientEmail || !privateKey) {
// // //     throw new Error("Firebase Admin credentials are not configured.");
// // //   }

// // //   return initializeApp({
// // //     credential: cert({ projectId, clientEmail, privateKey }),
// // //   });
// // // }

// // // export function adminAuth() {
// // //   return getAuth(adminApp());
// // // }

// // // export function adminDb() {
// // //   return getFirestore(adminApp());
// // // }










// // import "server-only";
// // import { readFileSync } from "fs";
// // import { join } from "path";
// // import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
// // import { getAuth } from "firebase-admin/auth";
// // import { getFirestore } from "firebase-admin/firestore";

// // function adminApp(): App {
// //   if (getApps().length > 0) return getApp();
// //   const file = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || join(process.cwd(), "secrets", "serviceAccountKey.json");
// //   const account = JSON.parse(readFileSync(file, "utf8"));
// //   return initializeApp({
// //     credential: cert({
// //       projectId: account.project_id,
// //       clientEmail: account.client_email,
// //       privateKey: String(account.private_key).replace(/\\n/g, "\n"),
// //     }),
// //   });
// // }

// // export function adminAuth() {
// //   return getAuth(adminApp());
// // }

// // export function adminDb() {
// //   return getFirestore(adminApp());
// // }








// // import "server-only";
// // import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
// // import { getAuth } from "firebase-admin/auth";
// // import { getFirestore } from "firebase-admin/firestore";

// // function adminApp(): App {
// //   if (getApps().length > 0) return getApp();

// //   const projectId = process.env.FIREBASE_PROJECT_ID;
// //   const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
// //   const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

// //   if (!projectId || !clientEmail || !privateKey) {
// //     throw new Error("Firebase admin credentials are missing.");
// //   }

// //   return initializeApp({
// //     credential: cert({ projectId, clientEmail, privateKey }),
// //   });
// // }

// // export function adminAuth() {
// //   return getAuth(adminApp());
// // }

// // export function adminDb() {
// //   return getFirestore(adminApp());
// // }

















// import "server-only";
// import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
// import { getAuth } from "firebase-admin/auth";
// import { getFirestore } from "firebase-admin/firestore";

// function adminApp(): App {
//   if (getApps().length > 0) return getApp();

//   const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
//   const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
//   const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

//   if (!projectId || !clientEmail || !privateKey) {
//     throw new Error("Firebase Admin credentials are not configured.");
//   }

//   return initializeApp({
//     credential: cert({ projectId, clientEmail, privateKey }),
//   });
// }

// export function adminAuth() {
//   return getAuth(adminApp());
// }

// export function adminDb() {
//   return getFirestore(adminApp());
// }













import "server-only";
import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { initializeFirestore } from "firebase-admin/firestore";

function adminApp(): App {
  if (getApps().length > 0) return getApp();

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase Admin credentials are not configured.");
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

export function adminAuth() {
  return getAuth(adminApp());
}

export function adminDb() {
  return initializeFirestore(adminApp(), { preferRest: true });
}
