
// "use client";

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useMemo,
//   useState,
//   type ReactNode,
// } from "react";

// type SoundType = "notification" | "order" | "success" | "error";

// type AudioContextValue = {
//   soundEnabled: boolean;
//   setSoundEnabled: (enabled: boolean) => void;
//   toggleSound: () => void;
//   playNotificationSound: (type?: SoundType) => void;
// };

// const AudioContext = createContext<AudioContextValue | undefined>(undefined);

// type AudioProviderProps = {
//   children: ReactNode;
// };

// export function AudioProvider({ children }: AudioProviderProps) {
//   const [soundEnabled, setSoundEnabledState] = useState(true);

//   useEffect(() => {
//     try {
//       const savedPreference = window.localStorage.getItem(
//         "juone_vendor_sound_enabled"
//       );

//       if (savedPreference === "true") {
//         setSoundEnabledState(true);
//       } else if (savedPreference === "false") {
//         setSoundEnabledState(false);
//       }
//     } catch (error) {
//       console.warn("Could not read audio preference:", error);
//     }
//   }, []);

//   const setSoundEnabled = useCallback((enabled: boolean) => {
//     setSoundEnabledState(enabled);

//     try {
//       window.localStorage.setItem(
//         "juone_vendor_sound_enabled",
//         String(enabled)
//       );
//     } catch (error) {
//       console.warn("Could not save audio preference:", error);
//     }
//   }, []);

//   const toggleSound = useCallback(() => {
//     setSoundEnabledState((current) => {
//       const nextValue = !current;

//       try {
//         window.localStorage.setItem(
//           "juone_vendor_sound_enabled",
//           String(nextValue)
//         );
//       } catch (error) {
//         console.warn("Could not save audio preference:", error);
//       }

//       return nextValue;
//     });
//   }, []);

//   const playNotificationSound = useCallback(
//     (type: SoundType = "notification") => {
//       if (!soundEnabled || typeof window === "undefined") {
//         return;
//       }

//       const AudioContextConstructor =
//         window.AudioContext ||
//         (window as typeof window & {
//           webkitAudioContext?: typeof AudioContext;
//         }).webkitAudioContext;

//       if (!AudioContextConstructor) {
//         return;
//       }

//       let audioContext: AudioContext | null = null;

//       try {
//         audioContext = new AudioContextConstructor();

//         const soundPatterns: Record<
//           SoundType,
//           Array<{ frequency: number; duration: number }>
//         > = {
//           notification: [
//             { frequency: 880, duration: 0.12 },
//             { frequency: 1174, duration: 0.16 },
//           ],
//           order: [
//             { frequency: 660, duration: 0.15 },
//             { frequency: 880, duration: 0.15 },
//             { frequency: 1174, duration: 0.22 },
//           ],
//           success: [
//             { frequency: 784, duration: 0.12 },
//             { frequency: 988, duration: 0.12 },
//             { frequency: 1174, duration: 0.2 },
//           ],
//           error: [
//             { frequency: 440, duration: 0.18 },
//             { frequency: 330, duration: 0.24 },
//           ],
//         };

//         const pattern = soundPatterns[type];
//         let startTime = audioContext.currentTime;

//         pattern.forEach((note) => {
//           const oscillator = audioContext!.createOscillator();
//           const gain = audioContext!.createGain();

//           oscillator.type = "sine";
//           oscillator.frequency.setValueAtTime(
//             note.frequency,
//             startTime
//           );

//           gain.gain.setValueAtTime(0.0001, startTime);
//           gain.gain.exponentialRampToValueAtTime(
//             0.12,
//             startTime + 0.02
//           );
//           gain.gain.exponentialRampToValueAtTime(
//             0.0001,
//             startTime + note.duration
//           );

//           oscillator.connect(gain);
//           gain.connect(audioContext!.destination);

//           oscillator.start(startTime);
//           oscillator.stop(startTime + note.duration);

//           startTime += note.duration + 0.045;
//         });

//         const contextToClose = audioContext;
//         window.setTimeout(() => {
//           void contextToClose.close().catch(() => undefined);
//         }, Math.max(500, (startTime - audioContext!.currentTime) * 1000 + 150));
//       } catch (error) {
//         console.warn("Could not play notification sound:", error);

//         if (audioContext) {
//           void audioContext.close().catch(() => undefined);
//         }
//       }
//     },
//     [soundEnabled]
//   );

//   const value = useMemo<AudioContextValue>(
//     () => ({
//       soundEnabled,
//       setSoundEnabled,
//       toggleSound,
//       playNotificationSound,
//     }),
//     [
//       soundEnabled,
//       setSoundEnabled,
//       toggleSound,
//       playNotificationSound,
//     ]
//   );

//   return (
//     <AudioContext.Provider value={value}>
//       {children}
//     </AudioContext.Provider>
//   );
// }

// export function useAudio(): AudioContextValue {
//   const context = useContext(AudioContext);

//   if (!context) {
//     throw new Error("useAudio must be used inside an AudioProvider.");
//   }

//   return context;
// }





















// "use client";

// import { useEffect, type ReactNode } from "react";

// import { ensureAuthListener } from "@/store/vendorAuthStore";

// export { useAuth } from "@/hooks/useAuth";

// type AuthProviderProps = {
//   children: ReactNode;
// };

// export function AuthProvider({ children }: AuthProviderProps) {
//   useEffect(() => {
//     ensureAuthListener();
//   }, []);

//   return <>{children}</>;
// }





























"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type SoundKind = "order" | "notification";

type AudioContextValue = {
  soundEnabled: boolean;
  audioBlocked: boolean;
  setSoundEnabled: (value: boolean) => void;
  toggleSound: () => void;
  playNotificationSound: (kind?: SoundKind) => void;
};

const STORAGE_KEY = "juvendor_sound_enabled";
const SoundContext = createContext<AudioContextValue | undefined>(undefined);

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

const TONES: Record<SoundKind, Array<[number, number]>> = {
  // [frequency Hz, start offset seconds]
  order: [
    [880, 0],
    [1175, 0.22],
    [880, 0.44],
    [1175, 0.66],
  ],
  notification: [[660, 0]],
};

export function AudioProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(true);

  const getContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;

    if (!contextRef.current) {
      const Constructor =
        window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;

      if (!Constructor) return null;

      contextRef.current = new Constructor();
    }

    return contextRef.current;
  }, []);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "0") {
        enabledRef.current = false;
        setSoundEnabledState(false);
      }
    } catch {
      // Storage can be blocked. Sound simply stays on.
    }
  }, []);

  // Browsers only allow sound after a click or key press.
  useEffect(() => {
    function unlock() {
      const context = getContext();

      if (!context) return;

      void context
        .resume()
        .then(() => setAudioBlocked(context.state !== "running"))
        .catch(() => undefined);
    }

    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [getContext]);

  useEffect(() => {
    return () => {
      const context = contextRef.current;
      contextRef.current = null;

      if (context && context.state !== "closed") {
        void context.close().catch(() => undefined);
      }
    };
  }, []);

  const setSoundEnabled = useCallback(
    (value: boolean) => {
      enabledRef.current = value;
      setSoundEnabledState(value);

      try {
        window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
      } catch {
        // Ignore storage errors.
      }

      if (value) {
        void getContext()?.resume().catch(() => undefined);
      }
    },
    [getContext],
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled(!enabledRef.current);
  }, [setSoundEnabled]);

  const playNotificationSound = useCallback(
    (kind: SoundKind = "notification") => {
      if (!enabledRef.current) return;

      const context = getContext();

      if (!context) return;

      if (context.state === "suspended") {
        void context.resume().catch(() => undefined);
      }

      if (context.state !== "running") {
        setAudioBlocked(true);
        return;
      }

      setAudioBlocked(false);

      const start = context.currentTime;

      for (const [frequency, offset] of TONES[kind]) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.0001, start + offset);
        gain.gain.exponentialRampToValueAtTime(0.35, start + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.2);

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start + offset);
        oscillator.stop(start + offset + 0.22);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
      }
    },
    [getContext],
  );

  const value = useMemo<AudioContextValue>(
    () => ({
      soundEnabled,
      audioBlocked,
      setSoundEnabled,
      toggleSound,
      playNotificationSound,
    }),
    [soundEnabled, audioBlocked, setSoundEnabled, toggleSound, playNotificationSound],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useAudio(): AudioContextValue {
  const context = useContext(SoundContext);

  if (!context) {
    throw new Error("useAudio must be used inside an AudioProvider.");
  }

  return context;
}