"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type UseOrderAudioOptions = {
  enabled?: boolean;
  volume?: number;
  frequency?: number;
  durationMs?: number;
};

type UseOrderAudioReturn = {
  audioEnabled: boolean;
  enableAudio: () => Promise<void>;
  disableAudio: () => void;
  playOrderAlert: () => Promise<void>;
  error: string | null;
};

export function useOrderAudio(
  options: UseOrderAudioOptions = {},
): UseOrderAudioReturn {
  const {
    enabled = false,
    volume = 0.35,
    frequency = 880,
    durationMs = 450,
  } = options;

  const [audioEnabled, setAudioEnabled] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = audioEnabled;
  }, [audioEnabled]);

  useEffect(() => {
    setAudioEnabled(enabled);
  }, [enabled]);

  const getAudioContext = useCallback((): AudioContext => {
    const AudioContextConstructor =
      window.AudioContext ??
      (
        window as typeof window & {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext;

    if (!AudioContextConstructor) {
      throw new Error("Audio is not supported by this browser.");
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContextConstructor();
    }

    return audioContextRef.current;
  }, []);

  const enableAudio = useCallback(async () => {
    try {
      setError(null);

      const context = getAudioContext();

      if (context.state === "suspended") {
        await context.resume();
      }

      setAudioEnabled(true);
      enabledRef.current = true;
    } catch (audioError) {
      const message =
        audioError instanceof Error
          ? audioError.message
          : "Unable to enable audio.";

      setError(message);
      throw audioError;
    }
  }, [getAudioContext]);

  const disableAudio = useCallback(() => {
    enabledRef.current = false;
    setAudioEnabled(false);
  }, []);

  const playOrderAlert = useCallback(async () => {
    if (!enabledRef.current) return;

    try {
      setError(null);

      const context = getAudioContext();

      if (context.state === "suspended") {
        await context.resume();
      }

      const safeVolume = Math.max(0, Math.min(1, volume));
      const safeFrequency = Math.max(100, Math.min(2000, frequency));
      const safeDuration = Math.max(100, Math.min(3000, durationMs));

      const startTime = context.currentTime;

      // Two short tones make the new-order alert easier to notice.
      const tones = [
        { offset: 0, frequency: safeFrequency },
        { offset: 0.18, frequency: safeFrequency * 1.2 },
      ];

      for (const tone of tones) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(
          tone.frequency,
          startTime + tone.offset,
        );

        gain.gain.setValueAtTime(0.0001, startTime + tone.offset);
        gain.gain.exponentialRampToValueAtTime(
          Math.max(0.0001, safeVolume * 0.15),
          startTime + tone.offset + 0.025,
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          startTime + tone.offset + safeDuration / 1000,
        );

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start(startTime + tone.offset);
        oscillator.stop(
          startTime + tone.offset + safeDuration / 1000 + 0.02,
        );

        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
      }
    } catch (audioError) {
      const message =
        audioError instanceof Error
          ? audioError.message
          : "Unable to play the order alert.";

      setError(message);
    }
  }, [durationMs, frequency, getAudioContext, volume]);

  useEffect(() => {
    return () => {
      const context = audioContextRef.current;
      audioContextRef.current = null;

      if (context && context.state !== "closed") {
        void context.close().catch(() => undefined);
      }
    };
  }, []);

  return {
    audioEnabled,
    enableAudio,
    disableAudio,
    playOrderAlert,
    error,
  };
}

export default useOrderAudio;