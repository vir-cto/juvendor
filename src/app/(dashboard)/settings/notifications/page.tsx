
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type NotificationPreferences = {
  orderAlerts: boolean;
  bookingAlerts: boolean;
  paymentAlerts: boolean;
  settlementAlerts: boolean;
  reviewAlerts: boolean;
  accountAlerts: boolean;
  pushEnabled: boolean;
  emailEnabled: boolean;
  soundEnabled: boolean;
};

const defaults: NotificationPreferences = {
  orderAlerts: true,
  bookingAlerts: true,
  paymentAlerts: true,
  settlementAlerts: true,
  reviewAlerts: true,
  accountAlerts: true,
  pushEnabled: true,
  emailEnabled: true,
  soundEnabled: true,
};

type PreferenceKey = keyof NotificationPreferences;

const eventPreferences: {
  key: PreferenceKey;
  title: string;
  description: string;
}[] = [
  {
    key: "orderAlerts",
    title: "Order notifications",
    description: "New orders, cancellations, and order status updates.",
  },
  {
    key: "bookingAlerts",
    title: "Booking and appointment notifications",
    description: "New bookings, appointment changes, and reminders.",
  },
  {
    key: "paymentAlerts",
    title: "Payment notifications",
    description: "Payment confirmations, failures, and refund updates.",
  },
  {
    key: "settlementAlerts",
    title: "Settlement notifications",
    description: "Settlement creation, processing, and payout results.",
  },
  {
    key: "reviewAlerts",
    title: "Review notifications",
    description: "New customer reviews and review-related activity.",
  },
  {
    key: "accountAlerts",
    title: "Account and document notifications",
    description: "Document review results, account status, and JuERP requests.",
  },
];

const deliveryPreferences: {
  key: PreferenceKey;
  title: string;
  description: string;
}[] = [
  {
    key: "pushEnabled",
    title: "Push notifications",
    description: "Receive alerts on supported devices after notification permission is granted.",
  },
  {
    key: "emailEnabled",
    title: "Email notifications",
    description: "Receive supported account and activity alerts by email.",
  },
  {
    key: "soundEnabled",
    title: "Notification sounds",
    description: "Allow sound for supported in-app notifications.",
  },
];

export default function SettingsNotificationsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [preferences, setPreferences] =
    useState<NotificationPreferences>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadedOnce, setLoadedOnce] = useState(false);

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    const preferencesRef = doc(
      db,
      "vendor_notification_preferences",
      applicationId
    );

    return onSnapshot(
      preferencesRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();

          if (data.ownerUid !== user.uid) {
            setError("You do not have access to these preferences.");
            setLoading(false);
            return;
          }

          setPreferences({
            orderAlerts: data.orderAlerts ?? defaults.orderAlerts,
            bookingAlerts: data.bookingAlerts ?? defaults.bookingAlerts,
            paymentAlerts: data.paymentAlerts ?? defaults.paymentAlerts,
            settlementAlerts:
              data.settlementAlerts ?? defaults.settlementAlerts,
            reviewAlerts: data.reviewAlerts ?? defaults.reviewAlerts,
            accountAlerts: data.accountAlerts ?? defaults.accountAlerts,
            pushEnabled: data.pushEnabled ?? defaults.pushEnabled,
            emailEnabled: data.emailEnabled ?? defaults.emailEnabled,
            soundEnabled: data.soundEnabled ?? defaults.soundEnabled,
          });
        } else {
          setPreferences(defaults);
        }

        setLoadedOnce(true);
        setLoading(false);
        setError("");
      },
      () => {
        setError(
          "Unable to load preferences. Check your Firestore security rules."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  function toggle(key: PreferenceKey) {
    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
    setSuccess("");
  }

  async function savePreferences() {
    if (!user?.uid || !applicationId) {
      setError("Your session or vendor application is unavailable.");
      return;
    }

    if (!loadedOnce) {
      setError("Wait for your current preferences to finish loading.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await setDoc(
        doc(db, "vendor_notification_preferences", applicationId),
        {
          applicationId,
          ownerUid: user.uid,
          ...preferences,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setSuccess("Your notification preferences have been saved.");
    } catch {
      setError(
        "Could not save your preferences. Check your Firestore permissions and try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function resetPreferences() {
    setPreferences(defaults);
    setSuccess("");
    setError("");
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/settings" style={styles.backLink}>← Settings</Link>
          <div style={styles.eyebrow}>ALERT PREFERENCES</div>
          <h1 style={styles.title}>Notifications</h1>
          <p style={styles.subtitle}>
            Choose the vendor activity alerts you want to receive.
          </p>
        </div>
      </header>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      {loading ? (
        <section style={styles.card}>Loading notification preferences...</section>
      ) : (
        <>
          <section style={styles.card}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Activity notifications</h2>
                <p style={styles.sectionSubtitle}>
                  Select which events should generate notifications for your
                  vendor application.
                </p>
              </div>
            </div>

            <div style={styles.preferenceList}>
              {eventPreferences.map((item) => (
                <PreferenceRow
                  key={item.key}
                  title={item.title}
                  description={item.description}
                  checked={preferences[item.key]}
                  onChange={() => toggle(item.key)}
                />
              ))}
            </div>
          </section>

          <section style={styles.card}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Delivery preferences</h2>
                <p style={styles.sectionSubtitle}>
                  Choose supported notification delivery methods.
                </p>
              </div>
            </div>

            <div style={styles.preferenceList}>
              {deliveryPreferences.map((item) => (
                <PreferenceRow
                  key={item.key}
                  title={item.title}
                  description={item.description}
                  checked={preferences[item.key]}
                  onChange={() => toggle(item.key)}
                />
              ))}
            </div>
          </section>

          <section style={styles.notice}>
            <strong>Important account alerts</strong>
            <p>
              Some security, payment, legal, or account-status messages may
              still be sent when necessary. These preferences do not change
              your vendor approval status or disable required service
              communications.
            </p>
          </section>

          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => void resetPreferences()}
              disabled={saving}
              style={styles.secondaryButton}
            >
              Reset to defaults
            </button>

            <button
              type="button"
              onClick={() => void savePreferences()}
              disabled={saving || !loadedOnce}
              style={styles.primaryButton}
            >
              {saving ? "Saving..." : "Save preferences"}
            </button>
          </div>
        </>
      )}
    </main>
  );
}

function PreferenceRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div style={styles.preferenceRow}>
      <div style={styles.preferenceText}>
        <div style={styles.preferenceTitle}>{title}</div>
        <p style={styles.preferenceDescription}>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onChange}
        style={{
          ...styles.switch,
          background: checked ? "#F47719" : "#D9D4CF",
        }}
      >
        <span
          style={{
            ...styles.switchThumb,
            transform: checked ? "translateX(20px)" : "translateX(0)",
          }}
        />
      </button>
    </div>
  );
}


const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 28,
    minHeight: "100%",
    background: "#F5F7FB",
    color: "#07152D",
  },
  header: {
    marginBottom: 23,
    padding: 24,
    borderRadius: 15,
    background: "linear-gradient(115deg, #07152D, #17365F)",
  },
  backLink: {
    display: "inline-block",
    color: "#FFAD70",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 800,
    marginBottom: 13,
  },
  eyebrow: {
    color: "#FFAD70",
    fontSize: 11,
    fontWeight: 850,
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 29,
    fontWeight: 850,
    margin: "8px 0",
    color: "#FFFFFF",
  },
  subtitle: {
    color: "#D5DEEB",
    fontSize: 13,
    lineHeight: 1.7,
    margin: 0,
  },
  card: {
    maxWidth: 900,
    background: "#FFFFFF",
    border: "1px solid #E4EAF2",
    borderRadius: 14,
    padding: 23,
    marginBottom: 18,
    boxShadow: "0 3px 12px rgba(7,21,45,.035)",
  },
  sectionHeader: {
    marginBottom: 17,
  },
  sectionTitle: {
    margin: "0 0 7px",
    fontSize: 17,
    fontWeight: 850,
    color: "#07152D",
  },
  sectionSubtitle: {
    color: "#718096",
    fontSize: 12,
    lineHeight: 1.7,
    margin: 0,
  },
  preferenceList: {
    display: "flex",
    flexDirection: "column",
  },
  preferenceRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    padding: "18px 0",
    borderTop: "1px solid #E9EDF3",
  },
  preferenceText: {
    minWidth: 0,
    flex: 1,
  },
  preferenceTitle: {
    fontSize: 13,
    fontWeight: 850,
    color: "#07152D",
  },
  preferenceDescription: {
    color: "#718096",
    fontSize: 11,
    lineHeight: 1.7,
    margin: "6px 0 0",
  },
  switch: {
    width: 46,
    height: 26,
    border: 0,
    borderRadius: 20,
    padding: 3,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: "#FFFFFF",
    boxShadow: "0 1px 3px #0002",
    transition: "transform 0.2s",
  },
  notice: {
    maxWidth: 900,
    padding: 17,
    borderRadius: 11,
    background: "#FFF5EA",
    border: "1px solid #F9D8B6",
    color: "#8D4A0B",
    fontSize: 12,
    lineHeight: 1.8,
  },
  actions: {
    maxWidth: 900,
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 11,
    marginTop: 21,
  },
  secondaryButton: {
    padding: "11px 16px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    background: "#FFFFFF",
    color: "#34445C",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
  },
  primaryButton: {
    padding: "12px 18px",
    border: 0,
    borderRadius: 9,
    background: "#F47719",
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: 850,
    cursor: "pointer",
  },
  error: {
    padding: 13,
    background: "#FFF0F0",
    border: "1px solid #F0C3C3",
    color: "#B42318",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
  success: {
    padding: 13,
    background: "#E9F9EE",
    border: "1px solid #BFE5CD",
    color: "#237A43",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
};
