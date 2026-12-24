
"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { vendorApi } from "@/lib/client/vendorApi";
import {
  DAY_NAMES,
  defaultSchedule,
  parseSchedule,
  validateSchedule,
  type WeekSchedule,
} from "@/lib/utils/storeHours";
import StorePauseCard from "@/components/settings/StorePauseCard";

export default function StoreHoursPage() {
  const { user, applicationId } = useVendorDashboard();

  const [schedule, setSchedule] = useState<WeekSchedule>(defaultSchedule());
  const [auto, setAuto] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!applicationId) {
      setLoading(false);
      return;
    }

    getDoc(doc(db, "vendors", applicationId))
      .then((snap) => {
        const data = snap.data();
        setSchedule(parseSchedule(data?.storeHours));
        setAuto(data?.autoStoreHours === true);
      })
      .catch(() => setError("Unable to load your store hours."))
      .finally(() => setLoading(false));
  }, [applicationId]);

  function updateDay(day: number, patch: Partial<WeekSchedule[string]>) {
    setSchedule((current) => ({
      ...current,
      [String(day)]: { ...current[String(day)], ...patch },
    }));
  }

  function copyMondayToAll() {
    setSchedule((current) => {
      const monday = current["1"];
      const next: WeekSchedule = {};

      for (let day = 0; day < 7; day += 1) {
        next[String(day)] = { ...monday };
      }

      return next;
    });
  }

  async function save() {
    setError("");
    setSuccess("");

    const problem = validateSchedule(schedule);

    if (problem) {
      setError(problem);
      return;
    }

    if (!user || !applicationId) {
      setError("Your vendor session is unavailable.");
      return;
    }

    setSaving(true);

    try {
      await vendorApi(user, "/api/vendors/store-hours", {
        applicationId,
        storeHours: schedule,
        autoStoreHours: auto,
      });

      setSuccess(
        auto
          ? "Saved. Your store will open and close automatically at these times (Indian time)."
          : "Saved. Automatic opening is off, so use the store toggle to open and close."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save store hours."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="store-hours-page">
      <div className="page-header">
        <div>
          <span className="eyebrow">STORE SETTINGS</span>
          <h1>Store Hours</h1>
          <p>
            Manage your weekly opening and closing schedule. Your store
            follows Indian Standard Time (IST).
          </p>
        </div>

        <div className="header-icon">◷</div>
      </div>

      {error && <div className="message error-message">{error}</div>}
      {success && <div className="message success-message">{success}</div>}

      <StorePauseCard user={user} applicationId={applicationId} />

      <section className="schedule-card">
        <div className="section-heading">
          <div>
            <h2>Weekly Schedule</h2>
            <p>Choose the hours your store is available each day.</p>
          </div>

          <span className="timezone">IST · UTC +5:30</span>
        </div>

        {loading ? (
          <p className="loading-text">Loading your store hours...</p>
        ) : (
          <>
            <label className="auto-setting">
              <input
                type="checkbox"
                checked={auto}
                onChange={(e) => setAuto(e.target.checked)}
              />

              <span>
                <strong>Automatic store hours</strong>
                <small>
                  Automatically open and close your store according to this
                  schedule.
                </small>
              </span>
            </label>

            <div className="schedule-list">
              {DAY_NAMES.map((name, day) => {
                const entry = schedule[String(day)];

                return (
                  <div
                    className={`day-row ${entry.closed ? "day-closed" : ""}`}
                    key={name}
                  >
                    <div className="day-name">{name}</div>

                    <label className="closed-option">
                      <input
                        type="checkbox"
                        checked={entry.closed}
                        onChange={(e) =>
                          updateDay(day, { closed: e.target.checked })
                        }
                      />
                      <span>Closed</span>
                    </label>

                    <div className="time-fields">
                      <input
                        type="time"
                        className="time-input"
                        disabled={entry.closed}
                        value={entry.open}
                        onChange={(e) =>
                          updateDay(day, { open: e.target.value })
                        }
                      />

                      <span className="time-separator">to</span>

                      <input
                        type="time"
                        className="time-input"
                        disabled={entry.closed}
                        value={entry.close}
                        onChange={(e) =>
                          updateDay(day, { close: e.target.value })
                        }
                      />
                    </div>

                    <span
                      className={`day-status ${
                        entry.closed ? "closed-status" : "open-status"
                      }`}
                    >
                      {entry.closed ? "Closed" : "Open"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="schedule-note">
              <strong>Note:</strong> A closing time earlier than the opening
              time means your store stays open past midnight.
            </div>

            <div className="schedule-actions">
              <button
                type="button"
                className="copy-button"
                onClick={copyMondayToAll}
              >
                Copy Monday to all days
              </button>

              <button
                type="button"
                className="save-button"
                disabled={saving}
                onClick={() => void save()}
              >
                {saving ? "Saving..." : "Save Store Hours"}
              </button>
            </div>
          </>
        )}
      </section>

      <style jsx>{`
        .store-hours-page {
          min-height: 100vh;
          padding: 28px;
          background: #f5f7fb;
          color: #07152d;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }

        .eyebrow {
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .page-header h1 {
          margin: 8px 0;
          font-size: 28px;
          font-weight: 850;
          color: #07152d;
        }

        .page-header p,
        .section-heading p {
          margin: 0;
          color: #718096;
          font-size: 13px;
          line-height: 1.7;
        }

        .header-icon {
          width: 54px;
          height: 54px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #07152d;
          color: #f47719;
          font-size: 30px;
        }

        .message {
          padding: 13px 16px;
          margin-bottom: 16px;
          border-radius: 10px;
          font-size: 13px;
        }

        .error-message {
          background: #fff0f0;
          color: #b42318;
        }

        .success-message {
          background: #eaf8ef;
          color: #237a43;
        }

        .schedule-card {
          margin-top: 22px;
          padding: 24px;
          border: 1px solid #e8edf4;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 5px 20px #07152d08;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .section-heading h2 {
          margin: 0 0 6px;
          font-size: 18px;
          font-weight: 800;
        }

        .timezone {
          padding: 8px 11px;
          border-radius: 8px;
          background: #fff3e9;
          color: #c65b0c;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
        }

        .auto-setting {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          margin-bottom: 20px;
          border: 1px solid #f5d7bd;
          border-radius: 12px;
          background: #fff9f4;
          cursor: pointer;
        }

        .auto-setting input,
        .closed-option input {
          accent-color: #f47719;
          width: 17px;
          height: 17px;
          cursor: pointer;
        }

        .auto-setting strong,
        .auto-setting small {
          display: block;
        }

        .auto-setting strong {
          font-size: 13px;
        }

        .auto-setting small {
          margin-top: 4px;
          color: #718096;
          font-size: 11px;
          line-height: 1.5;
        }

        .schedule-list {
          border-top: 1px solid #edf0f5;
        }

        .day-row {
          display: grid;
          grid-template-columns: 110px 100px minmax(220px, 1fr) 65px;
          align-items: center;
          gap: 14px;
          padding: 14px 8px;
          border-bottom: 1px solid #edf0f5;
        }

        .day-name {
          font-size: 13px;
          font-weight: 800;
        }

        .closed-option {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #64748b;
          font-size: 12px;
          cursor: pointer;
        }

        .time-fields {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .time-input {
          width: 125px;
          min-width: 0;
          padding: 9px 10px;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          background: #fff;
          color: #07152d;
          font-size: 12px;
        }

        .time-input:focus {
          outline: none;
          border-color: #f47719;
          box-shadow: 0 0 0 3px #f4771918;
        }

        .time-input:disabled {
          background: #f1f3f6;
          color: #a0a8b5;
          cursor: not-allowed;
        }

        .time-separator {
          color: #94a3b8;
          font-size: 12px;
        }

        .day-status {
          text-align: center;
          padding: 6px 8px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .open-status {
          background: #e9f8ef;
          color: #21834b;
        }

        .closed-status {
          background: #f1f3f6;
          color: #778195;
        }

        .day-closed .day-name {
          color: #94a3b8;
        }

        .schedule-note {
          margin-top: 18px;
          padding: 12px;
          border-radius: 9px;
          background: #f5f7fb;
          color: #64748b;
          font-size: 11px;
          line-height: 1.7;
        }

        .schedule-note strong {
          color: #07152d;
        }

        .schedule-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 22px;
        }

        .copy-button,
        .save-button {
          padding: 11px 17px;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .copy-button {
          border: 1px solid #dce3ed;
          background: #fff;
          color: #07152d;
        }

        .copy-button:hover {
          background: #f5f7fb;
        }

        .save-button {
          border: 0;
          background: #f47719;
          color: #fff;
        }

        .save-button:hover {
          background: #df650d;
        }

        .save-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .loading-text {
          color: #718096;
          font-size: 13px;
        }

        @media (max-width: 760px) {
          .store-hours-page {
            padding: 16px;
          }

          .schedule-card {
            padding: 16px;
          }

          .day-row {
            grid-template-columns: 1fr auto;
            gap: 10px;
          }

          .time-fields {
            grid-column: 1 / -1;
            grid-row: 2;
          }

          .day-status {
            grid-column: 2;
            grid-row: 1;
          }

          .closed-option {
            grid-column: 1 / -1;
            grid-row: 3;
          }
        }

        @media (max-width: 420px) {
          .page-header h1 {
            font-size: 23px;
          }

          .section-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .time-input {
            width: 100%;
          }

          .time-fields {
            gap: 7px;
          }

          .schedule-actions {
            flex-direction: column;
          }

          .schedule-actions button {
            width: 100%;
          }
        }
      `}</style>
    </main>
  );
}
