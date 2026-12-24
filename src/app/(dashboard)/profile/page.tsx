"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { updateProfile } from "firebase/auth";

import { auth, db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type ProfileForm = {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  address: string;
  city: string;
  stateName: string;
  pincode: string;
  description: string;
};

const initialForm: ProfileForm = {
  fullName: "",
  email: "",
  phone: "",
  businessName: "",
  address: "",
  city: "",
  stateName: "",
  pincode: "",
  description: "",
};

function ProfileIcon({
  name,
  size = 20,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </svg>
      );

    case "store":
      return (
        <svg {...common}>
          <path d="M3 10v10h18V10" />
          <path d="m3 10 2-7h14l2 7" />
          <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );

    case "map":
      return (
        <svg {...common}>
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );

    case "edit":
      return (
        <svg {...common}>
          <path d="m15 5 4 4" />
          <path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );

    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

function ProfileField({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text",
  disabled = false,
  maxLength,
  helpText,
}: {
  label: string;
  name: keyof ProfileForm;
  value: string;
  onChange: (name: keyof ProfileForm, value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
  disabled?: boolean;
  maxLength?: number;
  helpText?: string;
}) {
  return (
    <div className="profile-field">
      <label htmlFor={`profile-${name}`}>
        {label}
        {required && <span className="required"> *</span>}
      </label>

      <input
        id={`profile-${name}`}
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
        autoComplete={
          name === "fullName"
            ? "name"
            : name === "email"
              ? "email"
              : name === "phone"
                ? "tel"
                : name === "pincode"
                  ? "postal-code"
                  : "off"
        }
      />

      {helpText && <small className="field-help">{helpText}</small>}
    </div>
  );
}

export default function VendorProfilePage() {
  const {
    user,
    application,
    applicationId,
    refreshApplication,
  } = useVendorDashboard();

  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editMode, setEditMode] = useState(false);

  const profileChangePending =
    String(
      (application as {
        profileChangeRequestStatus?: string;
      } | null | undefined)?.profileChangeRequestStatus ?? ""
    ) === "PENDING";

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoadingProfile(true);
      setError("");

      try {
        const applicationRef = doc(db, "vendors", applicationId);
        const snapshot = await getDoc(applicationRef);

        if (!snapshot.exists()) {
          throw new Error("The vendor application could not be found.");
        }

        const data = snapshot.data();

        if (data.ownerUid !== user.uid) {
          throw new Error(
            "You do not have permission to view this application."
          );
        }

        if (cancelled) return;

        setForm({
          fullName: data.fullName ?? user.displayName ?? "",
          email: data.email ?? user.email ?? "",
          phone: data.phone ?? "",
          businessName: data.businessName ?? "",
          address: data.address ?? "",
          city: data.city ?? "",
          stateName: data.stateName ?? "",
          pincode: data.pincode ?? "",
          description: data.description ?? "",
        });
      } catch (caughtError) {
        console.error("Unable to load vendor profile:", caughtError);

        if (!cancelled) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load your profile."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    }

    if (applicationId && user.uid) {
      void loadProfile();
    } else {
      setLoadingProfile(false);
    }

    return () => {
      cancelled = true;
    };
  }, [applicationId, user.uid, user.displayName, user.email]);

  const handleChange = (name: keyof ProfileForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const validateForm = () => {
    if (form.fullName.trim().length < 2) {
      return "Enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return "Enter a valid email address.";
    }

    const phoneDigits = form.phone.replace(/\D/g, "");

    if (
      phoneDigits.length > 0 &&
      (phoneDigits.length < 10 || phoneDigits.length > 15)
    ) {
      return "Enter a valid contact number.";
    }

    if (form.pincode.trim() && !/^\d{6}$/.test(form.pincode.trim())) {
      return "Enter a valid six-digit Indian PIN code.";
    }

    if (
      form.businessName.trim() &&
      form.businessName.trim().length < 2
    ) {
      return "Business name must contain at least two characters.";
    }

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationMessage = validateForm();

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    if (!applicationId) {
      setError("Application reference is missing.");
      return;
    }

    setSaving(true);

    try {
      const applicationRef = doc(db, "vendors", applicationId);
      const snapshot = await getDoc(applicationRef);

      if (!snapshot.exists()) {
        throw new Error("The vendor application could not be found.");
      }

      const existingData = snapshot.data();

      if (existingData.ownerUid !== user.uid) {
        throw new Error(
          "You do not have permission to update this application."
        );
      }

      const isActive = application.vendorStatus === "ACTIVE";

      const identityChanged =
        form.fullName.trim() !== String(existingData.fullName ?? "") ||
        form.phone.trim() !== String(existingData.phone ?? "") ||
        form.businessName.trim() !==
          String(existingData.businessName ?? "") ||
        form.address.trim() !== String(existingData.address ?? "") ||
        form.city.trim() !== String(existingData.city ?? "") ||
        form.stateName.trim() !== String(existingData.stateName ?? "") ||
        form.pincode.trim() !== String(existingData.pincode ?? "");

      if (isActive && identityChanged) {
        if (
          String(existingData.profileChangeRequestStatus ?? "") ===
          "PENDING"
        ) {
          throw new Error(
            "A profile-change request is already waiting for JuERP review."
          );
        }

        const token = await auth.currentUser.getIdToken();

        const response = await fetch(
          "/api/vendors/profile/change-request",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              applicationId,
              fullName: form.fullName.trim(),
              phone: form.phone.trim(),
              businessName: form.businessName.trim(),
              address: form.address.trim(),
              city: form.city.trim(),
              stateName: form.stateName.trim(),
              pincode: form.pincode.trim(),
            }),
          }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            result.message ||
              result.error ||
              "Unable to submit profile change request."
          );
        }

        // Only the description is updated immediately.
        // Identity details remain unchanged until approval.
        await updateDoc(applicationRef, {
          description: form.description.trim(),
          profileUpdatedAt: serverTimestamp(),
        });

        await refreshApplication();
        setEditMode(false);

        setSuccess(
          result.message ||
            "Identity changes were sent to JuERP. They apply only after approval."
        );

        return;
      }

      await updateDoc(applicationRef, {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        businessName: form.businessName.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        stateName: form.stateName.trim(),
        pincode: form.pincode.trim(),
        description: form.description.trim(),
        profileUpdatedAt: serverTimestamp(),
      });

      if (auth.currentUser.displayName !== form.fullName.trim()) {
        await updateProfile(auth.currentUser, {
          displayName: form.fullName.trim(),
        });
      }

      await refreshApplication();
      setEditMode(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (caughtError) {
      console.error("Unable to save vendor profile:", caughtError);

      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    setError("");
    setSuccess("");
    setEditMode(false);

    try {
      const snapshot = await getDoc(doc(db, "vendors", applicationId));

      if (snapshot.exists()) {
        const data = snapshot.data();

        if (data.ownerUid !== user.uid) {
          throw new Error("You cannot access this application.");
        }

        setForm({
          fullName: data.fullName ?? user.displayName ?? "",
          email: data.email ?? user.email ?? "",
          phone: data.phone ?? "",
          businessName: data.businessName ?? "",
          address: data.address ?? "",
          city: data.city ?? "",
          stateName: data.stateName ?? "",
          pincode: data.pincode ?? "",
          description: data.description ?? "",
        });
      }
    } catch (caughtError) {
      console.error("Unable to restore profile:", caughtError);
      setError("Unable to reload your saved profile.");
    }
  };

  const moduleName =
    application.selectedModule ||
    application.moduleId ||
    "Not selected";

  const statusLabel =
    application.vendorStatus === "ACTIVE"
      ? "Active"
      : application.vendorStatus === "REJECTED"
        ? "Changes required"
        : application.vendorStatus === "PENDING" ||
            application.vendorStatus === "SUBMITTED"
          ? "Under review"
          : "In progress";

  const isActive = application.vendorStatus === "ACTIVE";

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <div className="breadcrumb">
            <Link href="/">Overview</Link>
            <span>/</span>
            <strong>My Profile</strong>
          </div>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and business contact details.
          </p>
        </div>

        {!loadingProfile && !editMode && (
          <button
            type="button"
            className="edit-button"
            onClick={() => {
              setError("");
              setSuccess("");
              setEditMode(true);
            }}
            disabled={isActive && profileChangePending}
          >
            <ProfileIcon name="edit" size={17} />
            Edit profile
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          <ProfileIcon name="check" size={18} />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {profileChangePending && (
        <div className="alert alert-pending" role="status">
          <ProfileIcon name="shield" size={18} />
          <span>
            A profile-change request is pending JuERP review. Live business
            details stay unchanged until it is approved.
          </span>
        </div>
      )}

      {loadingProfile ? (
        <div className="loading-card">
          <div className="spinner" />
          <h2>Loading your profile</h2>
          <p>Fetching your saved account information...</p>
        </div>
      ) : (
        <div className="profile-grid">
          <aside className="summary-column">
            <section className="summary-card">
              <div className="profile-cover">
                <div className="avatar">
                  {form.fullName
                    ? form.fullName
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part.charAt(0).toUpperCase())
                        .join("")
                    : "V"}
                </div>
              </div>

              <div className="summary-body">
                <h2>{form.fullName || "Vendor name"}</h2>

                <p className="summary-email">
                  {form.email || "Email not provided"}
                </p>

                <div className="summary-divider" />

                <div className="summary-detail">
                  <span className="summary-icon">
                    <ProfileIcon name="store" size={17} />
                  </span>
                  <div>
                    <small>Business</small>
                    <strong>{form.businessName || "Not added yet"}</strong>
                  </div>
                </div>

                <div className="summary-detail">
                  <span className="summary-icon">
                    <ProfileIcon name="map" size={17} />
                  </span>
                  <div>
                    <small>Location</small>
                    <strong>
                      {[form.city, form.stateName]
                        .filter(Boolean)
                        .join(", ") || "Not added yet"}
                    </strong>
                  </div>
                </div>

                <div className="summary-detail">
                  <span className="summary-icon">
                    <ProfileIcon name="shield" size={17} />
                  </span>
                  <div>
                    <small>Application status</small>
                    <strong>{statusLabel}</strong>
                  </div>
                </div>
              </div>
            </section>

            <section className="security-card">
              <span className="security-icon">
                <ProfileIcon name="shield" size={21} />
              </span>

              <h3>Your information is important</h3>

              <p>
                Keep your contact details accurate. Your application approval
                and account permissions are managed by the JUONE administration
                team.
              </p>

              <Link href="/onboarding/application-status">
                View application status
                <ProfileIcon name="arrow" size={15} />
              </Link>
            </section>
          </aside>

          <section className="form-card">
            <div className="form-header">
              <div>
                <h2>Profile information</h2>
                <p>Update your contact and business details below.</p>
              </div>

              <span className="section-icon">
                <ProfileIcon name="user" size={21} />
              </span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <div className="section-heading">
                  <span className="section-number">01</span>
                  <div>
                    <h3>Personal information</h3>
                    <p>The contact details associated with your account.</p>
                  </div>
                </div>

                <div className="fields-grid">
                  <ProfileField
                    label="Full name"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    disabled={!editMode || saving}
                    maxLength={100}
                  />

                  <ProfileField
                    label="Email address"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    disabled
                    type="email"
                    helpText="Email changes require a separate verification process."
                  />

                  <ProfileField
                    label="Phone number"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter your contact number"
                    disabled={!editMode || saving}
                    type="tel"
                    maxLength={16}
                    helpText="Use the contact number associated with your business."
                  />
                </div>
              </div>

              <div className="form-divider" />

              <div className="form-section">
                <div className="section-heading">
                  <span className="section-number">02</span>
                  <div>
                    <h3>Business information</h3>
                    <p>Details displayed in your vendor application.</p>
                  </div>
                </div>

                <div className="fields-grid">
                  <ProfileField
                    label="Business name"
                    name="businessName"
                    value={form.businessName}
                    onChange={handleChange}
                    placeholder="Enter your business name"
                    disabled={!editMode || saving}
                    maxLength={150}
                  />

                  <ProfileField
                    label="City"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    disabled={!editMode || saving}
                    maxLength={100}
                  />

                  <ProfileField
                    label="State"
                    name="stateName"
                    value={form.stateName}
                    onChange={handleChange}
                    placeholder="Enter your state"
                    disabled={!editMode || saving}
                    maxLength={100}
                  />

                  <ProfileField
                    label="PIN code"
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="Six-digit PIN code"
                    disabled={!editMode || saving}
                    maxLength={6}
                  />

                  <div className="profile-field full-width">
                    <label htmlFor="profile-address">
                      Business address
                    </label>
                    <textarea
                      id="profile-address"
                      name="address"
                      value={form.address}
                      onChange={(event) =>
                        handleChange("address", event.target.value)
                      }
                      placeholder="Enter your business address"
                      disabled={!editMode || saving}
                      rows={3}
                      maxLength={500}
                    />
                  </div>

                  <div className="profile-field full-width">
                    <label htmlFor="profile-description">
                      Business description
                    </label>
                    <textarea
                      id="profile-description"
                      name="description"
                      value={form.description}
                      onChange={(event) =>
                        handleChange("description", event.target.value)
                      }
                      placeholder="Briefly describe your business"
                      disabled={!editMode || saving}
                      rows={4}
                      maxLength={1000}
                    />
                    <small className="field-help">
                      {form.description.length}/1000 characters
                    </small>
                  </div>
                </div>
              </div>

              <div className="form-divider" />

              <div className="form-section">
                <div className="section-heading">
                  <span className="section-number">03</span>
                  <div>
                    <h3>Vendor account details</h3>
                    <p>Your selected module and application reference.</p>
                  </div>
                </div>

                <div className="readonly-grid">
                  <div className="readonly-field">
                    <span>Vendor module</span>
                    <strong>{moduleName.replaceAll("_", " ")}</strong>
                  </div>

                  <div className="readonly-field">
                    <span>Application reference</span>
                    <strong title={applicationId}>
                      {applicationId || "Not available"}
                    </strong>
                  </div>

                  <div className="readonly-field">
                    <span>Account status</span>
                    <strong>
                      {application.accountStatus === "ACTIVE"
                        ? "Active"
                        : "Inactive"}
                    </strong>
                  </div>

                  <div className="readonly-field">
                    <span>Application status</span>
                    <strong>{statusLabel}</strong>
                  </div>
                </div>

                <div className="readonly-notice">
                  <ProfileIcon name="shield" size={18} />
                  <p>
                    When your account is active, changes to phone, business
                    name, or address are sent to JuERP for review. Description
                    can update immediately. Module, approval, and payment status
                    cannot be changed here.
                  </p>
                </div>
              </div>

              {editMode && (
                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="save-button"
                    disabled={saving || (isActive && profileChangePending)}
                  >
                    {saving ? (
                      <>
                        <span className="button-spinner" />
                        {isActive ? "Submitting..." : "Saving changes..."}
                      </>
                    ) : (
                      <>
                        <ProfileIcon name="check" size={17} />
                        {isActive ? "Submit for review" : "Save changes"}
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </section>
        </div>
      )}

      <style jsx>{`
        .profile-page {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
          color: #07152d;
        }

        .profile-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 12px;
          color: #64748b;
          font-size: 11px;
        }

        .breadcrumb a {
          color: #64748b;
          text-decoration: none;
        }

        .breadcrumb a:hover {
          color: #f47719;
        }

        .breadcrumb strong {
          color: #26364d;
        }

        .profile-header h1 {
          margin: 0 0 8px;
          color: #07152d;
          font-size: 28px;
          font-weight: 800;
        }

        .profile-header p {
          margin: 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.7;
        }

        .edit-button,
        .save-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 11px 16px;
          border: 0;
          border-radius: 10px;
          background: #f47719;
          color: white;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
        }

        .edit-button:hover,
        .save-button:hover {
          background: #d95f0e;
        }

        .edit-button:disabled,
        .save-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 15px;
          margin-bottom: 18px;
          border: 1px solid;
          border-radius: 11px;
          font-size: 12px;
          line-height: 1.6;
        }

        .alert > span {
          flex: 1;
          min-width: 0;
        }

        .alert button {
          margin-left: auto;
          border: 0;
          background: transparent;
          cursor: pointer;
          font-size: 20px;
        }

        .alert-error {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        .alert-success {
          border-color: #bbf7d0;
          background: #f0fdf4;
          color: #166534;
        }

        .alert-pending {
          border-color: #fed7aa;
          background: #fff7ed;
          color: #9a3412;
        }

        .loading-card {
          display: flex;
          min-height: 250px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px;
          border: 1px solid #e2e8f0;
          border-radius: 17px;
          background: white;
          text-align: center;
        }

        .spinner,
        .button-spinner {
          width: 25px;
          height: 25px;
          border: 3px solid #ffedd5;
          border-top-color: #f47719;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .loading-card h2 {
          margin: 18px 0 8px;
          font-size: 16px;
        }

        .loading-card p {
          margin: 0;
          color: #64748b;
          font-size: 12px;
        }

        .profile-grid {
          display: grid;
          grid-template-columns: minmax(250px, 0.72fr) minmax(0, 1.8fr);
          align-items: start;
          gap: 20px;
        }

        .summary-column {
          display: flex;
          flex-direction: column;
          gap: 18px;
          min-width: 0;
        }

        .summary-card,
        .security-card,
        .form-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          border-radius: 17px;
          background: white;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.04);
        }

        .profile-cover {
          display: grid;
          height: 126px;
          place-items: center;
          background: linear-gradient(135deg, #07152d, #17345c);
        }

        .avatar {
          display: grid;
          width: 83px;
          height: 83px;
          place-items: center;
          border: 5px solid white;
          border-radius: 25px;
          background: #fff3e8;
          color: #d95f0e;
          font-size: 24px;
          font-weight: 800;
        }

        .summary-body {
          padding: 28px 20px 21px;
        }

        .summary-body h2 {
          margin: 0 0 7px;
          color: #07152d;
          font-size: 17px;
          text-align: center;
        }

        .summary-email {
          margin: 0;
          overflow-wrap: anywhere;
          color: #64748b;
          font-size: 11px;
          text-align: center;
        }

        .summary-divider {
          height: 1px;
          margin: 22px 0 6px;
          background: #edf1f6;
        }

        .summary-detail {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 13px 0;
          border-bottom: 1px solid #edf1f6;
        }

        .summary-detail:last-child {
          border-bottom: 0;
        }

        .summary-icon,
        .security-icon,
        .section-icon {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          border-radius: 11px;
          background: #fff3e8;
          color: #d95f0e;
        }

        .summary-icon {
          width: 35px;
          height: 35px;
        }

        .summary-detail > div {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .summary-detail small {
          color: #64748b;
          font-size: 10px;
        }

        .summary-detail strong {
          overflow-wrap: anywhere;
          color: #26364d;
          font-size: 11px;
          line-height: 1.6;
        }

        .security-card {
          padding: 19px;
          background: #f8fafc;
        }

        .security-icon {
          width: 40px;
          height: 40px;
          margin-bottom: 13px;
        }

        .security-card h3 {
          margin: 0 0 8px;
          color: #07152d;
          font-size: 13px;
        }

        .security-card p {
          margin: 0 0 15px;
          color: #64748b;
          font-size: 11px;
          line-height: 1.8;
        }

        .security-card a {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #d95f0e;
          text-decoration: none;
          font-size: 11px;
          font-weight: 800;
        }

        .form-card {
          padding: 25px;
        }

        .form-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding-bottom: 22px;
          border-bottom: 1px solid #edf1f6;
        }

        .form-header h2 {
          margin: 0 0 7px;
          color: #07152d;
          font-size: 17px;
        }

        .form-header p {
          margin: 0;
          color: #64748b;
          font-size: 11px;
        }

        .section-icon {
          width: 42px;
          height: 42px;
        }

        .form-section {
          padding: 23px 0;
        }

        .section-heading {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 21px;
        }

        .section-number {
          display: grid;
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 11px;
          background: #fff3e8;
          color: #d95f0e;
          font-size: 11px;
          font-weight: 800;
        }

        .section-heading h3 {
          margin: 1px 0 6px;
          color: #26364d;
          font-size: 13px;
        }

        .section-heading p {
          margin: 0;
          color: #64748b;
          font-size: 10px;
          line-height: 1.7;
        }

        .fields-grid,
        .readonly-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 19px 17px;
        }

        .profile-field {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 8px;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .profile-field label {
          color: #26364d;
          font-size: 11px;
          font-weight: 700;
        }

        .required {
          color: #d95f0e;
        }

        .profile-field input,
        .profile-field textarea {
          width: 100%;
          min-width: 0;
          padding: 12px 13px;
          border: 1px solid #dce3ed;
          border-radius: 10px;
          outline: none;
          background: white;
          color: #07152d;
          font: inherit;
          font-size: 12px;
          line-height: 1.6;
        }

        .profile-field input {
          min-height: 43px;
        }

        .profile-field textarea {
          min-height: 85px;
          resize: vertical;
        }

        .profile-field input:focus,
        .profile-field textarea:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.1);
        }

        .profile-field input:disabled,
        .profile-field textarea:disabled {
          background: #f8fafc;
          color: #475569;
          cursor: not-allowed;
          opacity: 1;
        }

        .field-help {
          color: #64748b;
          font-size: 10px;
          line-height: 1.6;
        }

        .form-divider {
          height: 1px;
          background: #edf1f6;
        }

        .readonly-grid {
          gap: 12px;
        }

        .readonly-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
          padding: 14px;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          background: #f8fafc;
        }

        .readonly-field span {
          color: #64748b;
          font-size: 10px;
        }

        .readonly-field strong {
          overflow-wrap: anywhere;
          color: #26364d;
          font-size: 11px;
          line-height: 1.6;
        }

        .readonly-notice {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-top: 15px;
          padding: 13px;
          border: 1px solid #fed7aa;
          border-radius: 10px;
          background: #fff7ed;
          color: #d95f0e;
        }

        .readonly-notice svg {
          flex-shrink: 0;
        }

        .readonly-notice p {
          margin: 0;
          color: #9a3412;
          font-size: 10px;
          line-height: 1.8;
        }

        .form-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
          padding-top: 20px;
          border-top: 1px solid #edf1f6;
        }

        .cancel-button,
        .save-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 11px 16px;
          border-radius: 10px;
          cursor: pointer;
          font: inherit;
          font-size: 11px;
          font-weight: 800;
        }

        .cancel-button {
          border: 1px solid #dce3ed;
          background: white;
          color: #475569;
        }

        .cancel-button:hover {
          background: #f8fafc;
        }

        .save-button {
          border: 1px solid #f47719;
          background: #f47719;
          color: white;
        }

        .save-button:hover {
          border-color: #d95f0e;
          background: #d95f0e;
        }

        .save-button:disabled,
        .cancel-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .button-spinner {
          width: 16px;
          height: 16px;
          border-width: 2px;
          border-color: rgba(255, 255, 255, 0.35);
          border-top-color: white;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1100px) {
          .profile-grid {
            grid-template-columns: minmax(220px, 0.65fr) minmax(0, 1.5fr);
            gap: 15px;
          }

          .form-card {
            padding: 20px;
          }
        }

        @media (max-width: 850px) {
          .profile-grid {
            grid-template-columns: 1fr;
          }

          .summary-column {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            align-items: start;
          }

          .summary-card {
            grid-row: span 2;
          }
        }

        @media (max-width: 600px) {
          .profile-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-header h1 {
            font-size: 25px;
          }

          .edit-button {
            width: 100%;
          }

          .summary-column {
            display: flex;
          }

          .form-card {
            padding: 17px;
          }

          .fields-grid,
          .readonly-grid {
            grid-template-columns: 1fr;
          }

          .form-actions {
            align-items: stretch;
            flex-direction: column-reverse;
          }

          .cancel-button,
          .save-button {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}