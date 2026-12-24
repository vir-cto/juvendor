"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type VendorProfileData = {
  fullName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  businessType?: string;
  description?: string;
  address?: string;
  city?: string;
  stateName?: string;
  pincode?: string;
  ownerUid?: string;
  stateId?: string;
  districtId?: string;
  cityId?: string;
  latitude?: number | null;
  longitude?: number | null;
  location?: { latitude: number; longitude: number } | null;
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #e5e7eb",
  borderRadius: 10,
  padding: "12px 13px",
  fontSize: 14,
  color: "#1f2937",
  background: "#fff",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "#374151",
  marginBottom: 7,
};

export default function VendorProfile() {
  const { applicationId } = useVendorDashboard();

  const [profile, setProfile] = useState<VendorProfileData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      const user = auth.currentUser;

      if (!user || !applicationId) {
        if (!cancelled) {
          setError("Your session or vendor application could not be found.");
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError("");

        const snapshot = await getDoc(doc(db, "vendors", applicationId));

        if (!snapshot.exists()) {
          throw new Error("Vendor application not found.");
        }

        const data = snapshot.data() as VendorProfileData;

        if (data.ownerUid !== user.uid) {
          throw new Error("You do not have permission to view this profile.");
        }

        if (!cancelled) {
          setProfile({
            fullName: data.fullName ?? "",
            email: data.email ?? user.email ?? "",
            phone: data.phone ?? "",
            businessName: data.businessName ?? "",
            businessType: data.businessType ?? "",
            description: data.description ?? "",
            address: data.address ?? "",
            city: data.city ?? "",
            stateName: data.stateName ?? "",
            pincode: data.pincode ?? "",
            ownerUid: data.ownerUid,
            stateId: data.stateId ?? "",
            districtId: data.districtId ?? "",
            cityId: data.cityId ?? "",
            latitude: data.latitude ?? null,
            longitude: data.longitude ?? null,
            location: data.location ?? null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your profile.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [applicationId]);

  function updateField(
    field: keyof VendorProfileData,
    value: string,
  ) {
    setProfile((current) => ({ ...current, [field]: value }));
    setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const user = auth.currentUser;

    if (!user || !applicationId) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    const fullName = profile.fullName?.trim() ?? "";
    const phone = profile.phone?.trim() ?? "";
    const businessName = profile.businessName?.trim() ?? "";
    const address = profile.address?.trim() ?? "";
    const city = profile.city?.trim() ?? "";
    const stateName = profile.stateName?.trim() ?? "";
    const pincode = profile.pincode?.trim() ?? "";

    if (!fullName || !phone || !businessName) {
      setError("Name, phone number, and business name are required.");
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      setError("Enter a valid phone number.");
      return;
    }

    if (pincode && !/^[0-9]{4,10}$/.test(pincode)) {
      setError("Enter a valid postal code.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const vendorRef = doc(db, "vendors", applicationId);
      const snapshot = await getDoc(vendorRef);

      if (!snapshot.exists()) {
        throw new Error("Vendor application not found.");
      }

      if (snapshot.data().ownerUid !== user.uid) {
        throw new Error("You cannot edit this vendor profile.");
      }

      await updateDoc(vendorRef, {
        fullName,
        phone,
        businessName,
        businessType: profile.businessType?.trim() ?? "",
        description: profile.description?.trim() ?? "",
        address,
        city,
        stateName,
        pincode,
        stateId: profile.stateId ?? "",
        districtId: profile.districtId ?? "",
        cityId: profile.cityId ?? "",
        latitude: profile.latitude ?? null,
        longitude: profile.longitude ?? null,
        location: profile.location ?? null,
        profileUpdatedAt: serverTimestamp(),
      });

      setProfile((current) => ({
        ...current,
        fullName,
        phone,
        businessName,
        address,
        city,
        stateName,
        pincode,
      }));

      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section style={styles.card}>
        <p style={styles.muted}>Loading vendor profile...</p>
      </section>
    );
  }

  return (
    <section style={styles.card}>
      <div style={styles.header}>
        <div>
          <p style={styles.eyebrow}>ACCOUNT SETTINGS</p>
          <h2 style={styles.title}>Vendor profile</h2>
          <p style={styles.subtitle}>
            Manage your contact information and business details.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() => {
              setEditing(true);
              setError("");
              setSuccess("");
            }}
          >
            Edit profile
          </button>
        )}
      </div>

      {error && <div role="alert" style={styles.error}>{error}</div>}
      {success && (
        <div role="status" style={styles.success}>{success}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={styles.grid}>
          <div>
            <label style={labelStyle} htmlFor="vendor-full-name">
              Full name *
            </label>
            <input
              id="vendor-full-name"
              style={inputStyle}
              value={profile.fullName ?? ""}
              onChange={(event) => updateField("fullName", event.target.value)}
              disabled={!editing || saving}
              required
              autoComplete="name"
              maxLength={100}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="vendor-email">
              Email address
            </label>
            <input
              id="vendor-email"
              style={{ ...inputStyle, background: "#f9fafb" }}
              value={profile.email ?? ""}
              disabled
              readOnly
              type="email"
            />
            <small style={styles.helper}>
              Email is read-only here.
            </small>
          </div>

          <div>
            <label style={labelStyle} htmlFor="vendor-phone">
              Phone number *
            </label>
            <input
              id="vendor-phone"
              style={inputStyle}
              value={profile.phone ?? ""}
              onChange={(event) => updateField("phone", event.target.value)}
              disabled={!editing || saving}
              required
              autoComplete="tel"
              maxLength={20}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="vendor-business-name">
              Business name *
            </label>
            <input
              id="vendor-business-name"
              style={inputStyle}
              value={profile.businessName ?? ""}
              onChange={(event) =>
                updateField("businessName", event.target.value)
              }
              disabled={!editing || saving}
              required
              maxLength={150}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="vendor-business-type">
              Business type
            </label>
            <input
              id="vendor-business-type"
              style={inputStyle}
              value={profile.businessType ?? ""}
              onChange={(event) =>
                updateField("businessType", event.target.value)
              }
              disabled={!editing || saving}
              maxLength={100}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="vendor-pincode">
              Postal code
            </label>
            <input
              id="vendor-pincode"
              style={inputStyle}
              value={profile.pincode ?? ""}
              onChange={(event) => updateField("pincode", event.target.value)}
              disabled={!editing || saving}
              inputMode="numeric"
              maxLength={10}
            />
          </div>

          <div style={styles.fullWidth}>
            <label style={labelStyle} htmlFor="vendor-address">
              Business address
            </label>
            <input
              id="vendor-address"
              style={inputStyle}
              value={profile.address ?? ""}
              onChange={(event) => updateField("address", event.target.value)}
              disabled={!editing || saving}
              autoComplete="street-address"
              maxLength={250}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="vendor-city">
              City
            </label>
            <input
              id="vendor-city"
              style={inputStyle}
              value={profile.city ?? ""}
              onChange={(event) => updateField("city", event.target.value)}
              disabled={!editing || saving}
              autoComplete="address-level2"
              maxLength={100}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="vendor-state">
              State
            </label>
            <input
              id="vendor-state"
              style={inputStyle}
              value={profile.stateName ?? ""}
              onChange={(event) => updateField("stateName", event.target.value)}
              disabled={!editing || saving}
              autoComplete="address-level1"
              maxLength={100}
            />
          </div>

          <div style={styles.fullWidth}>
            <label style={labelStyle} htmlFor="vendor-description">
              Business description
            </label>
            <textarea
              id="vendor-description"
              style={{ ...inputStyle, minHeight: 100, resize: "vertical" }}
              value={profile.description ?? ""}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              disabled={!editing || saving}
              maxLength={1000}
              placeholder="Describe your business..."
            />
          </div>
        </div>

        {editing && (
          <div style={styles.actions}>
            <button
              type="button"
              style={styles.cancelButton}
              disabled={saving}
              onClick={() => {
                setEditing(false);
                setError("");
                setSuccess("");
                window.location.reload();
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={styles.primaryButton}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: "#fff",
    border: "1px solid #f0f0f0",
    borderRadius: 18,
    padding: 24,
    boxShadow: "0 4px 18px rgba(17, 24, 39, 0.04)",
    color: "#1f2937",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  eyebrow: {
    margin: "0 0 7px",
    color: "#D96510",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: "1.3px",
  },
  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 750,
    color: "#111827",
  },
  subtitle: {
    margin: "7px 0 0",
    color: "#6b7280",
    fontSize: 14,
    lineHeight: 1.6,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 20,
  },
  fullWidth: {
    gridColumn: "1 / -1",
  },
  helper: {
    display: "block",
    marginTop: 6,
    color: "#6b7280",
    fontSize: 11,
  },
  muted: {
    color: "#6b7280",
    fontSize: 14,
  },
  secondaryButton: {
    border: "1px solid #fed7aa",
    background: "#FFFAF6",
    color: "#D96510",
    padding: "10px 15px",
    borderRadius: 10,
    fontWeight: 700,
    cursor: "pointer",
  },
  primaryButton: {
    border: "none",
    background: "#F47B20",
    color: "#fff",
    padding: "12px 18px",
    borderRadius: 10,
    fontWeight: 700,
    cursor: "pointer",
  },
  cancelButton: {
    border: "1px solid #e5e7eb",
    background: "#fff",
    color: "#374151",
    padding: "12px 18px",
    borderRadius: 10,
    fontWeight: 600,
    cursor: "pointer",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 24,
    flexWrap: "wrap",
  },
  error: {
    marginBottom: 18,
    borderRadius: 10,
    padding: 12,
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    fontSize: 13,
  },
  success: {
    marginBottom: 18,
    borderRadius: 10,
    padding: 12,
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#166534",
    fontSize: 13,
  },
};