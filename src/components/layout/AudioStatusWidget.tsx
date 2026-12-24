
"use client";

import { useState } from "react";
import { useAudio } from "@/components/providers/AudioProvider";

type AudioStatusWidgetProps = {
  compact?: boolean;
};

export default function AudioStatusWidget({
  compact = false,
}: AudioStatusWidgetProps) {
  const {
    soundEnabled,
    setSoundEnabled,
    toggleSound,
    playNotificationSound,
  } = useAudio();

  const [showSettings, setShowSettings] = useState(false);

  function handleTestSound() {
    playNotificationSound("notification");
  }

  return (
    <div className="ju-audio-widget">
      <button
        type="button"
        className={`ju-audio-trigger ${soundEnabled ? "enabled" : "disabled"}`}
        onClick={() => {
          if (compact) {
            toggleSound();
          } else {
            setShowSettings((current) => !current);
          }
        }}
        aria-label={
          soundEnabled
            ? compact
              ? "Disable notification sounds"
              : "Open audio settings"
            : compact
              ? "Enable notification sounds"
              : "Open audio settings"
        }
        aria-expanded={compact ? undefined : showSettings}
        title={
          soundEnabled
            ? "Notification sounds enabled"
            : "Notification sounds disabled"
        }
      >
        <span className="ju-audio-icon">
          {soundEnabled ? "♫" : "♪"}
        </span>

        {!compact && (
          <span className="ju-audio-trigger-label">
            {soundEnabled ? "Sound on" : "Sound off"}
          </span>
        )}

        <span
          className={`ju-audio-indicator ${soundEnabled ? "on" : "off"}`}
        />
      </button>

      {!compact && showSettings && (
        <>
          <button
            type="button"
            className="ju-audio-backdrop"
            aria-label="Close audio settings"
            onClick={() => setShowSettings(false)}
          />

          <section
            className="ju-audio-popover"
            aria-label="Notification sound settings"
          >
            <div className="ju-audio-popover-header">
              <div>
                <strong>Notification sounds</strong>
                <p>Choose how your dashboard alerts sound.</p>
              </div>

              <button
                type="button"
                className="ju-audio-close"
                aria-label="Close settings"
                onClick={() => setShowSettings(false)}
              >
                ×
              </button>
            </div>

            <div className="ju-audio-setting-row">
              <div className="ju-audio-setting-copy">
                <strong>Enable sound alerts</strong>
                <span>
                  Play sounds for incoming orders and notifications.
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                aria-label="Enable notification sounds"
                className={`ju-audio-switch ${
                  soundEnabled ? "checked" : ""
                }`}
                onClick={() => setSoundEnabled(!soundEnabled)}
              >
                <span />
              </button>
            </div>

            <button
              type="button"
              className="ju-audio-test-button"
              onClick={handleTestSound}
              disabled={!soundEnabled}
            >
              <span>♫</span>
              Test notification sound
            </button>

            <p className="ju-audio-note">
              Your sound preference is saved in this browser. Browser
              permissions and device volume may affect playback.
            </p>
          </section>
        </>
      )}

      <style jsx>{`
        .ju-audio-widget {
          position: relative;
          display: inline-flex;
          align-items: center;
        }

        .ju-audio-trigger {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 39px;
          padding: 0 11px;
          border: 1px solid #f0e8df;
          border-radius: 11px;
          background: #ffffff;
          color: #444444;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }

        .ju-audio-trigger:hover {
          border-color: #fed7aa;
          background: #FFFAF6;
        }

        .ju-audio-trigger.enabled {
          color: #D96510;
        }

        .ju-audio-trigger.disabled {
          color: #666666;
        }

        .ju-audio-icon {
          font-size: 19px;
          line-height: 1;
        }

        .ju-audio-trigger-label {
          font-size: 11px;
          font-weight: 700;
        }

        .ju-audio-indicator {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }

        .ju-audio-indicator.on {
          background: #16a34a;
        }

        .ju-audio-indicator.off {
          background: #777777;
        }

        .ju-audio-backdrop {
          position: fixed;
          z-index: 50;
          inset: 0;
          width: 100%;
          height: 100%;
          border: 0;
          background: transparent;
        }

        .ju-audio-popover {
          position: absolute;
          z-index: 51;
          top: calc(100% + 10px);
          right: 0;
          width: min(340px, calc(100vw - 28px));
          padding: 17px;
          box-sizing: border-box;
          border: 1px solid #f0e8df;
          border-radius: 15px;
          background: #ffffff;
          box-shadow: 0 18px 45px #24242418;
        }

        .ju-audio-popover-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 14px;
          border-bottom: 1px solid #f5eee7;
        }

        .ju-audio-popover-header strong {
          color: #242424;
          font-size: 14px;
        }

        .ju-audio-popover-header p {
          margin: 6px 0 0;
          color: #666666;
          font-size: 11px;
          line-height: 1.5;
        }

        .ju-audio-close {
          display: grid;
          place-items: center;
          width: 27px;
          height: 27px;
          flex-shrink: 0;
          border: 0;
          border-radius: 7px;
          background: #FFF8F2;
          color: #444444;
          font-size: 20px;
          cursor: pointer;
        }

        .ju-audio-setting-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 17px 0;
        }

        .ju-audio-setting-copy {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .ju-audio-setting-copy strong {
          color: #44403c;
          font-size: 12px;
        }

        .ju-audio-setting-copy span {
          color: #666666;
          font-size: 10px;
          line-height: 1.5;
        }

        .ju-audio-switch {
          display: flex;
          align-items: center;
          width: 42px;
          height: 24px;
          flex-shrink: 0;
          padding: 3px;
          border: 0;
          border-radius: 20px;
          background: #d6d3d1;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .ju-audio-switch.checked {
          justify-content: flex-end;
          background: #F47B20;
        }

        .ju-audio-switch span {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 1px 3px #0000001a;
        }

        .ju-audio-test-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 11px;
          border: 1px solid #fed7aa;
          border-radius: 9px;
          background: #FFFAF6;
          color: #D96510;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
        }

        .ju-audio-test-button:hover:not(:disabled) {
          background: #ffedd5;
        }

        .ju-audio-test-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .ju-audio-note {
          margin: 12px 0 0;
          color: #777777;
          font-size: 10px;
          line-height: 1.6;
        }

        @media (max-width: 480px) {
          .ju-audio-popover {
            right: -45px;
          }
        }
      `}</style>
    </div>
  );
}
