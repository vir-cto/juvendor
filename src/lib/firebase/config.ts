
// import { getApp, getApps, initializeApp } from "firebase/app";
// import {
//   getAuth,
//   setPersistence,
//   browserLocalPersistence,
// } from "firebase/auth";
// import { initializeFirestore } from "firebase/firestore";
// import { getStorage } from "firebase/storage";

// // Read each public environment variable directly.
// // Next.js needs direct references to inline NEXT_PUBLIC_* variables
// // into browser-side code.
// const firebaseConfig = {
//   apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
//   authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
//   projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
//   storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
//   appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
//   measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
// };

// // Validate the resolved configuration instead of using process.env[key].
// const missingConfigKeys = [
//   !firebaseConfig.apiKey?.trim() &&
//     "NEXT_PUBLIC_FIREBASE_API_KEY",
//   !firebaseConfig.authDomain?.trim() &&
//     "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
//   !firebaseConfig.projectId?.trim() &&
//     "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
//   !firebaseConfig.storageBucket?.trim() &&
//     "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
//   !firebaseConfig.messagingSenderId?.trim() &&
//     "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
//   !firebaseConfig.appId?.trim() &&
//     "NEXT_PUBLIC_FIREBASE_APP_ID",
// ].filter((key): key is string => Boolean(key));

// if (missingConfigKeys.length > 0) {
//   throw new Error(
//     `Missing Firebase environment variables: ${missingConfigKeys.join(
//       ", ",
//     )}. Check .env.local in your project root and restart Next.js.`,
//   );
// }

// if (firebaseConfig.projectId !== "juvendor-87b63") {
//   console.warn(
//     "Firebase project ID does not match the expected JuVendor project.",
//   );
// }

// // Reuse the existing Firebase app during hot reload.
// const app =
//   getApps().length > 0
//     ? getApp()
//     : initializeApp(firebaseConfig);

// // Initialize Firebase services.
// const auth = getAuth(app);
// const db = initializeFirestore(app, {
//   experimentalAutoDetectLongPolling: true,
// });
// const storage = getStorage(app);

// // Configure browser authentication persistence.
// if (typeof window !== "undefined") {
//   void setPersistence(auth, browserLocalPersistence).catch(
//     (error: unknown) => {
//       console.error(
//         "Unable to configure Firebase Auth persistence:",
//         error,
//       );
//     },
//   );
// }

// export { app, auth, db, storage };
// export default app;










import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration from .env.local
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Validate required configuration
const missingConfigKeys = [
  !firebaseConfig.apiKey?.trim() &&
    "NEXT_PUBLIC_FIREBASE_API_KEY",
  !firebaseConfig.authDomain?.trim() &&
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  !firebaseConfig.projectId?.trim() &&
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  !firebaseConfig.storageBucket?.trim() &&
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  !firebaseConfig.messagingSenderId?.trim() &&
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  !firebaseConfig.appId?.trim() &&
    "NEXT_PUBLIC_FIREBASE_APP_ID",
].filter((key): key is string => Boolean(key));

if (missingConfigKeys.length > 0) {
  throw new Error(
    `Missing Firebase environment variables: ${missingConfigKeys.join(
      ", ",
    )}. Check .env.local and restart Next.js.`,
  );
}

// Ensure JuVendor connects to the intended Firebase project.
if (firebaseConfig.projectId !== "juone-final") {
  throw new Error(
    `Incorrect Firebase project ID: expected juone-final, received ${firebaseConfig.projectId}.`,
  );
}

// Reuse the existing Firebase app during development hot reload.
const app =
  getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);

// const db = initializeFirestore(app, {
//   experimentalAutoDetectLongPolling: true,
// });

function createDb(): Firestore {
  try {
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
      ...(typeof window !== "undefined"
        ? {
            localCache: persistentLocalCache({
              tabManager: persistentMultipleTabManager(),
            }),
          }
        : {}),
    });
  } catch {
    return getFirestore(app);
  }
}

const db = createDb();
const storage = getStorage(app);

// Configure browser authentication persistence
if (typeof window !== "undefined") {
  void setPersistence(auth, browserLocalPersistence).catch(
    (error: unknown) => {
      console.error(
        "Unable to configure Firebase Auth persistence:",
        error,
      );
    },
  );
}

export { app, auth, db, storage };
export default app;