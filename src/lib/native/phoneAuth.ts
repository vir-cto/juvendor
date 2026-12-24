// import { FirebaseAuthentication } from "@capacitor-firebase/authentication";

// export function isNativeApp(): boolean {
//   const cap = (window as unknown as {
//     Capacitor?: { isNativePlatform?: () => boolean };
//   }).Capacitor;
//   return Boolean(cap?.isNativePlatform?.());
// }

// export function sendNativeOtp(phoneNumber: string): Promise<string> {
//   return new Promise((resolve, reject) => {
//     let removeListener: (() => Promise<void>) | undefined;
//     const timer = setTimeout(() => {
//       void removeListener?.();
//       reject(new Error("Timed out waiting for the SMS code request."));
//     }, 60_000);

//     void FirebaseAuthentication.addListener("phoneCodeSent", (event) => {
//       clearTimeout(timer);
//       void removeListener?.();
//       resolve(event.verificationId);
//     }).then((handle) => {
//       removeListener = () => handle.remove();
//       FirebaseAuthentication.signInWithPhoneNumber({
//         phoneNumber,
//         skipNativeAuth: true,
//       }).catch((error: unknown) => {
//         clearTimeout(timer);
//         void removeListener?.();
//         reject(error);
//       });
//     });
//   });
// }


import { FirebaseAuthentication } from "@capacitor-firebase/authentication";

export function isNativeApp(): boolean {
  const cap = (window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
  }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export function sendNativeOtp(phoneNumber: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const handles: Array<{ remove: () => Promise<void> }> = [];

    const cleanup = () => {
      clearTimeout(timer);
      for (const handle of handles) {
        void handle.remove();
      }
      handles.length = 0;
    };

    const fail = (error: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };

    const timer = setTimeout(() => {
      fail(new Error("Timed out waiting for the SMS code request."));
    }, 60_000);

    Promise.all([
      FirebaseAuthentication.addListener("phoneCodeSent", (event) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(event.verificationId);
      }),
      FirebaseAuthentication.addListener("phoneVerificationCompleted", () => {
        const err = new Error(
          "Device auto-verified the phone number without an SMS verification ID."
        ) as Error & { code?: string };
        err.code = "auth/missing-verification-id";
        fail(err);
      }),
      FirebaseAuthentication.addListener("phoneVerificationFailed", (event) => {
        const err = new Error(event.message || "Phone verification failed.") as Error & {
          code?: string;
        };
        if (event.code) {
          err.code = event.code;
        }
        fail(err);
      }),
    ])
      .then((registered) => {
        if (settled) {
          for (const handle of registered) {
            void handle.remove();
          }
          return;
        }
        handles.push(...registered);
        return FirebaseAuthentication.signInWithPhoneNumber({
          phoneNumber,
          skipNativeAuth: true,
        });
      })
      .catch(fail);
  });
}
