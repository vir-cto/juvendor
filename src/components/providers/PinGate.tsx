// "use client";

// import { useEffect, useRef, useState, type ReactNode } from "react";
// import { onAuthStateChanged, signOut } from "firebase/auth";
// import { auth } from "@/lib/firebase/config";

// const HASH_KEY = "juvendor_pin_hash";
// const SALT_KEY = "juvendor_pin_salt";
// const UID_KEY = "juvendor_pin_uid";
// const FAIL_KEY = "juvendor_pin_fails";
// const MAX_FAILS = 5;
// const RELOCK_AFTER_MS = 30_000;

// type Mode = "loading" | "open" | "setup" | "locked";

// function isNativeApp(): boolean {
//   const cap = (window as unknown as {
//     Capacitor?: { isNativePlatform?: () => boolean };
//   }).Capacitor;
//   return Boolean(cap?.isNativePlatform?.());
// }

// async function hashPin(pin: string, salt: string): Promise<string> {
//   const enc = new TextEncoder();
//   const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
//   const bits = await crypto.subtle.deriveBits(
//     { name: "PBKDF2", salt: enc.encode(salt), iterations: 150_000, hash: "SHA-256" },
//     key,
//     256
//   );
//   return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
// }

// function clearPin() {
//   [HASH_KEY, SALT_KEY, UID_KEY, FAIL_KEY].forEach((k) => localStorage.removeItem(k));
// }

// export default function PinGate({ children }: { children: ReactNode }) {
//   const [mode, setMode] = useState<Mode>("open");
//   const [uid, setUid] = useState<string | null>(null);
//   const [pin, setPin] = useState("");
//   const [confirmPin, setConfirmPin] = useState("");
//   const [error, setError] = useState("");
//   const hiddenAt = useRef(0);

//   useEffect(() => {
//     // The PIN only exists in the Android app. On the website, show the app straight away.
//     if (!isNativeApp()) return;
//     setMode("loading");

//     return onAuthStateChanged(auth, (user) => {
//       if (!user) {
//         clearPin();
//         setUid(null);
//         setMode("open");
//         return;
//       }
//       setUid(user.uid);
//       if (!isNativeApp()) {
//         setMode("open");
//         return;
//       }
//       const hasPin =
//         localStorage.getItem(HASH_KEY) && localStorage.getItem(UID_KEY) === user.uid;
//       setMode(hasPin ? "locked" : "setup");
//     });
//   }, []);

//   useEffect(() => {
//     function onVisibility() {
//       if (document.visibilityState === "hidden") {
//         hiddenAt.current = Date.now();
//       } else if (
//         hiddenAt.current &&
//         Date.now() - hiddenAt.current > RELOCK_AFTER_MS &&
//         isNativeApp() &&
//         localStorage.getItem(HASH_KEY)
//       ) {
//         setPin("");
//         setMode((m) => (m === "open" ? "locked" : m));
//       }
//     }
//     document.addEventListener("visibilitychange", onVisibility);
//     return () => document.removeEventListener("visibilitychange", onVisibility);
//   }, []);

//   async function savePin() {
//     if (!/^\d{4,6}$/.test(pin)) return setError("PIN must be 4 to 6 digits.");
//     if (pin !== confirmPin) return setError("PINs do not match.");
//     const salt = crypto.randomUUID();
//     localStorage.setItem(SALT_KEY, salt);
//     localStorage.setItem(HASH_KEY, await hashPin(pin, salt));
//     localStorage.setItem(UID_KEY, uid ?? "");
//     localStorage.setItem(FAIL_KEY, "0");
//     setPin("");
//     setConfirmPin("");
//     setError("");
//     setMode("open");
//   }

//   async function unlock() {
//     const salt = localStorage.getItem(SALT_KEY) ?? "";
//     const stored = localStorage.getItem(HASH_KEY);
//     if ((await hashPin(pin, salt)) === stored) {
//       localStorage.setItem(FAIL_KEY, "0");
//       setPin("");
//       setError("");
//       setMode("open");
//       return;
//     }
//     const fails = Number(localStorage.getItem(FAIL_KEY) ?? "0") + 1;
//     localStorage.setItem(FAIL_KEY, String(fails));
//     setPin("");
//     if (fails >= MAX_FAILS) {
//       clearPin();
//       await signOut(auth); // too many wrong PINs: back to OTP login
//       return;
//     }
//     setError(`Wrong PIN. ${MAX_FAILS - fails} attempt(s) left.`);
//   }

//   async function forgotPin() {
//     clearPin();
//     await signOut(auth);
//   }

//   if (mode === "open") return <>{children}</>;
//   if (mode === "loading") return null;

//   const isSetup = mode === "setup";
//   return (
//     <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "grid", placeItems: "center", background: "#FFFAF6" }}>
//       <div style={{ width: 300, padding: 24, background: "#fff", border: "1px solid #f0e5dc", borderRadius: 16 }}>
//         <h2 style={{ margin: "0 0 6px" }}>{isSetup ? "Create your PIN" : "Enter your PIN"}</h2>
//         <p style={{ margin: "0 0 16px", fontSize: 12, color: "#777" }}>
//           {isSetup ? "Use this 4 to 6 digit PIN to open the app." : "Enter your PIN to continue."}
//         </p>
//         <input
//           type="password"
//           inputMode="numeric"
//           maxLength={6}
//           autoFocus
//           value={pin}
//           onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
//           placeholder="PIN"
//           style={{ width: "100%", padding: 12, marginBottom: 10, boxSizing: "border-box" }}
//         />
//         {isSetup && (
//           <input
//             type="password"
//             inputMode="numeric"
//             maxLength={6}
//             value={confirmPin}
//             onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
//             placeholder="Confirm PIN"
//             style={{ width: "100%", padding: 12, marginBottom: 10, boxSizing: "border-box" }}
//           />
//         )}
//         {error && <p style={{ color: "#b42318", fontSize: 12 }}>{error}</p>}
//         <button
//           type="button"
//           onClick={() => void (isSetup ? savePin() : unlock())}
//           style={{ width: "100%", padding: 12, border: 0, borderRadius: 9, background: "#f47b20", color: "#fff", fontWeight: 800 }}
//         >
//           {isSetup ? "Save PIN" : "Unlock"}
//         </button>
//         {!isSetup && (
//           <button
//             type="button"
//             onClick={() => void forgotPin()}
//             style={{ width: "100%", marginTop: 10, background: "none", border: 0, color: "#b9580b", fontSize: 12 }}
//           >
//             Forgot PIN? Sign in with OTP
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }


"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";

const HASH_KEY = "juvendor_pin_hash";
const SALT_KEY = "juvendor_pin_salt";
const UID_KEY = "juvendor_pin_uid";
const FAIL_KEY = "juvendor_pin_fails";
const MAX_FAILS = 5;
const RELOCK_AFTER_MS = 30_000;

type Mode = "loading" | "open" | "setup" | "locked";

// Load Firebase config lazily so it never runs during server rendering.
const getAuthClient = () =>
  import("@/lib/firebase/config").then((m) => m.auth);

function isNativeApp(): boolean {
  const cap = (window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
  }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

async function hashPin(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(salt), iterations: 150_000, hash: "SHA-256" },
    key,
    256
  );
  return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function clearPin() {
  [HASH_KEY, SALT_KEY, UID_KEY, FAIL_KEY].forEach((k) => localStorage.removeItem(k));
}

export default function PinGate({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("open");
  const [uid, setUid] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const hiddenAt = useRef(0);

  useEffect(() => {
    // The PIN only exists in the Android app. On the website, show the app straight away.
    if (!isNativeApp()) return;
    setMode("loading");

    let unsub: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
      const auth = await getAuthClient();
      if (cancelled) return;

      unsub = onAuthStateChanged(auth, (user) => {
        if (!user) {
          clearPin();
          setUid(null);
          setMode("open");
          return;
        }
        setUid(user.uid);
        if (!isNativeApp()) {
          setMode("open");
          return;
        }
        const hasPin =
          localStorage.getItem(HASH_KEY) && localStorage.getItem(UID_KEY) === user.uid;
        setMode(hasPin ? "locked" : "setup");
      });
    })();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  useEffect(() => {
    function onVisibility() {
      if (document.visibilityState === "hidden") {
        hiddenAt.current = Date.now();
      } else if (
        hiddenAt.current &&
        Date.now() - hiddenAt.current > RELOCK_AFTER_MS &&
        isNativeApp() &&
        localStorage.getItem(HASH_KEY)
      ) {
        setPin("");
        setMode((m) => (m === "open" ? "locked" : m));
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  async function savePin() {
    if (!/^\d{4,6}$/.test(pin)) return setError("PIN must be 4 to 6 digits.");
    if (pin !== confirmPin) return setError("PINs do not match.");
    const salt = crypto.randomUUID();
    localStorage.setItem(SALT_KEY, salt);
    localStorage.setItem(HASH_KEY, await hashPin(pin, salt));
    localStorage.setItem(UID_KEY, uid ?? "");
    localStorage.setItem(FAIL_KEY, "0");
    setPin("");
    setConfirmPin("");
    setError("");
    setMode("open");
  }

  async function unlock() {
    const salt = localStorage.getItem(SALT_KEY) ?? "";
    const stored = localStorage.getItem(HASH_KEY);
    if ((await hashPin(pin, salt)) === stored) {
      localStorage.setItem(FAIL_KEY, "0");
      setPin("");
      setError("");
      setMode("open");
      return;
    }
    const fails = Number(localStorage.getItem(FAIL_KEY) ?? "0") + 1;
    localStorage.setItem(FAIL_KEY, String(fails));
    setPin("");
    if (fails >= MAX_FAILS) {
      clearPin();
      await signOut(await getAuthClient()); // too many wrong PINs: back to OTP login
      return;
    }
    setError(`Wrong PIN. ${MAX_FAILS - fails} attempt(s) left.`);
  }

  async function forgotPin() {
    clearPin();
    await signOut(await getAuthClient());
  }

  if (mode === "open") return <>{children}</>;
  if (mode === "loading") return null;

  const isSetup = mode === "setup";
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "grid", placeItems: "center", background: "#FFFAF6" }}>
      <div style={{ width: 300, padding: 24, background: "#fff", border: "1px solid #f0e5dc", borderRadius: 16 }}>
        <h2 style={{ margin: "0 0 6px" }}>{isSetup ? "Create your PIN" : "Enter your PIN"}</h2>
        <p style={{ margin: "0 0 16px", fontSize: 12, color: "#777" }}>
          {isSetup ? "Use this 4 to 6 digit PIN to open the app." : "Enter your PIN to continue."}
        </p>
        <input
          type="password"
          inputMode="numeric"
          maxLength={6}
          autoFocus
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          placeholder="PIN"
          style={{ width: "100%", padding: 12, marginBottom: 10, boxSizing: "border-box" }}
        />
        {isSetup && (
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
            placeholder="Confirm PIN"
            style={{ width: "100%", padding: 12, marginBottom: 10, boxSizing: "border-box" }}
          />
        )}
        {error && <p style={{ color: "#b42318", fontSize: 12 }}>{error}</p>}
        <button
          type="button"
          onClick={() => void (isSetup ? savePin() : unlock())}
          style={{ width: "100%", padding: 12, border: 0, borderRadius: 9, background: "#f47b20", color: "#fff", fontWeight: 800 }}
        >
          {isSetup ? "Save PIN" : "Unlock"}
        </button>
        {!isSetup && (
          <button
            type="button"
            onClick={() => void forgotPin()}
            style={{ width: "100%", marginTop: 10, background: "none", border: 0, color: "#b9580b", fontSize: 12 }}
          >
            Forgot PIN? Sign in with OTP
          </button>
        )}
      </div>
    </div>
  );
}
