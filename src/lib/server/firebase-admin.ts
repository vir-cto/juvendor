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
import { getFirestore, initializeFirestore, type Firestore } from "firebase-admin/firestore";

const PROJECT_ID = "juone-final";
const CLIENT_EMAIL = "firebase-adminsdk-fbsvc@juone-final.iam.gserviceaccount.com";
const PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDDQvg28PgaaIaS\n65J8zW8i/1VYGAH9z0UXLgSfEIEVFkRp6HGLUcO7bpl+yqtFuAkUI0jSV+f1Zgab\nwFszUjDI8HJlDVLi+CJoybnqdr2SMJEjyZxb4Ltt66B6FwYDh7NPCR7zdYAeEIQp\nTVxRv531x2cCFenqf35kyyl/2kxCvtD9BEbk8Y4mRnN7Cg+CVp6sVGtntUXP4bd4\nKx3F7lDI3MibfgfAq+Q9pYSl3HTpn1P8xFtwQjD1UP5w4rU56zC2u228EvjHz10U\njwFoeYKcpTxJbRCjhR5MAV5/+MLpawBfVl4tWpJdgyvkvmO3j+oCGl8gy/4loST8\nwWpXm/dBAgMBAAECggEAWF0EKwjdnkXTMMW+ow/szW+zVYx3yj50S8sdeEZlw/8x\nsqPoTl4QL9AbUo+w9noUUbKuD9KMPDeRogZov07gmO6HNkfTTLdyCu3PXtWhcHje\nFc31HncTGulY1Cd7JznP4WKFSTPRaMmcpXxG3Q/UEhfM+9qi4uYTctWl0CAgBsu7\noG9+AloRy6CRtfnpX34J44rpcNA521jYpjYH3Ofb+W1jeNS/0CWP+McxA8QMtIyA\nY9auTJ4gc8HITDkUR73EwIFvS+HCJTjzq6PKBmt59Y6MhquM8KLyk397KOL7yqT0\nXNWXQvWI99qoHqBVkfB0PLDoa1obPzANuCt80nu+6QKBgQD9cmnW3ASYFPARqJS8\n24IHywMaLnGJmwxOtVxsFk/WEm9Tu+jvdCLvdTtS7/Z4Wty5tVIqdDAKafAAvqj4\nTSnZtvZXriocVzQS/mTqkRa7E+Np5O+x73aE0zcmSBMr4T4CwTlrNTQ3+MKImNPu\nRnAC33Ob6DBBbqoIPMTQLW0UNwKBgQDFOoIk42lTcs3IMJT9W6cxGSziA8kFSU1S\nQe4CZuP1DDcadnIqVODuB6h7icOGTDdhxdcGrY2O0Rqf51nB475HqrGhxgPyfn6F\nT/wEEvvRG0SOsSONLMx4TguJ9Swa+teHH3xl4zPNTfNgHQHQhYejNgLahkoX0fRB\niVZhhgmERwKBgQCABliCaVeEvybZtK+VishvSVSC2C0QFpsr8x8Blm+zslI8GPK8\naozvKufRqFd3SmavBHHB8jkGOac7qRPPgaL/UBW2CstIz6AFbC3r82hpDc3Vgwi1\neEIFLHByTPwqMThSyepIRnLfRzB1McX0We5g9SEAA1TE6LLJQHEmu5ubFwKBgBuT\nSZz0usYzF/h0anBd/ytLNM5I7zMxA4GLvEZTsm2RjqbBhsbKZUSCh5j2MwM05s1h\nxuWlIFSmgc13oEIOoI0OnZVbxTODYhcrjrXXHaQn5tb4h1r2t4PejZh1UfxXtAit\na0wnjxeWXX/DrnxEHym/pHh/LB7WeQsss4ohHnWDAoGBAMCgTME+d1MHaQJnQBf1\neKt3yqddKlClNdRVcDC1kifmQEtDXpaal6xGGi4yqMAXgkL4FXvU+mqmXRxCJl2b\n7N8+D5uVCOOtLYaJFdI8kuvIXTguO0NcK9xq/Sv3KCZkWHBenOQQge/VoKiHn9d1\ncGyJZkzj7gOa4Gw3t73o1/mv\n-----END PRIVATE KEY-----\n";

function adminApp(): App {
  if (getApps().length > 0) return getApp();
  return initializeApp({
    credential: cert({
      projectId: PROJECT_ID,
      clientEmail: CLIENT_EMAIL,
      privateKey: PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
}

let database: Firestore | undefined;

export function adminAuth() {
  return getAuth(adminApp());
}

export function adminDb() {
  if (database) return database;
  const app = adminApp();
  database = initializeFirestore(app, { preferRest: true });
  return database;
}

void getFirestore;
