"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type BankDetails = {
  accountHolderName?: string;
  bankName?: string;
  branch?: string;
  ifscCode?: string;
  accountLast4?: string;
  bankDetailsSubmitted?: boolean;
};

type BankChangeForm = {
  accountHolderName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  bankName: string;
  branch: string;
};

const initialForm: BankChangeForm = {
  accountHolderName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: "",
  bankName: "",
  branch: "",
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

export default function BankDetailsCard() {
  const { applicationId } = useVendorDashboard();

  const [bank, setBank] = useState<BankDetails>({});
  const [form, setForm] = useState<BankChangeForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadBankDetails() {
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

        const data = snapshot.data();

        if (data.ownerUid !== user.uid) {
          throw new Error("You do not have permission to view these details.");
        }

        if (!cancelled) {
          setBank({
                        accountHolderName:
              data.bankAccountHolder ?? data.accountHolderName ?? "",
            bankName: data.bankName ?? "",
            branch: data.bankBranch ?? data.branch ?? "",
            ifscCode: data.bankIfsc ?? data.ifscCode ?? "",
            accountLast4: data.bankAccountLast4 ?? data.accountLast4 ?? "",
            bankDetailsSubmitted: data.bankDetailsSubmitted === true,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load bank details.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadBankDetails();

    return () => {
      cancelled = true;
    };
  }, [applicationId]);

  function updateField(field: keyof BankChangeForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const user = auth.currentUser;

    if (!user || !applicationId) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    const accountHolderName = form.accountHolderName.trim();
    const accountNumber = form.accountNumber.trim();
    const confirmAccountNumber = form.confirmAccountNumber.trim();
    const ifscCode = form.ifscCode.trim().toUpperCase();
    const bankName = form.bankName.trim();
    const branch = form.branch.trim();

    if (
      !accountHolderName ||
      !accountNumber ||
      !confirmAccountNumber ||
      !ifscCode ||
      !bankName
    ) {
      setError("Complete all required bank details.");
      return;
    }

    if (accountNumber !== confirmAccountNumber) {
      setError("The account numbers do not match.");
      return;
    }

    if (!/^[0-9]{6,24}$/.test(accountNumber)) {
      setError("Enter a valid account number using digits only.");
      return;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
      setError("Enter a valid 11-character IFSC code.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      // Re-check ownership before sending sensitive details to the server.
      const vendorSnapshot = await getDoc(
        doc(db, "vendors", applicationId),
      );

      if (!vendorSnapshot.exists()) {
        throw new Error("Vendor application not found.");
      }

      if (vendorSnapshot.data().ownerUid !== user.uid) {
        throw new Error("You cannot change these bank details.");
      }

      const idToken = await user.getIdToken();

      const response = await fetch("/api/vendors/banking/change-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          applicationId,
          accountHolderName,
          accountNumber,
          ifscCode,
          bankName,
          branch,
        }),
      });

      const result: { message?: string; error?: string } =
        await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            "Unable to submit your bank-change request.",
        );
      }

      setSuccess(
        result.message ||
          "Your bank-change request has been submitted for admin review.",
      );

      // Clear sensitive values from component state after submission.
      setForm(initialForm);
      setShowForm(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your bank-change request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section style={styles.card}>
        <p style={styles.muted}>Loading bank details...</p>
      </section>
    );
  }

  return (
    <section style={styles.card}>
      <div style={styles.header}>
        <div style={styles.headingGroup}>
          <div style={styles.iconBox} aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 10h18" />
              <path d="M5 10v9" />
              <path d="M9 10v9" />
              <path d="M15 10v9" />
              <path d="M19 10v9" />
              <path d="M3 19h18" />
              <path d="m12 3 9 5H3l9-5Z" />
            </svg>
          </div>

          <div>
            <p style={styles.eyebrow}>PAYOUT INFORMATION</p>
            <h2 style={styles.title}>Bank details</h2>
            <p style={styles.subtitle}>
              Manage the bank account associated with your vendor application.
            </p>
          </div>
        </div>

        {!showForm && (
          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() => {
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
          >
            {bank.bankDetailsSubmitted ? "Request change" : "Add bank details"}
          </button>
        )}
      </div>

      {error && (
        <div role="alert" style={styles.error}>
          {error}
        </div>
      )}

      {success && (
        <div role="status" style={styles.success}>
          {success}
        </div>
      )}

      <div style={styles.securityNote}>
        <span style={styles.securityIcon}>🔒</span>
        <p style={styles.securityText}>
          Your complete account number is not displayed here. Bank-detail
          changes are submitted to the backend for processing and review.
        </p>
      </div>

      <div style={styles.detailsPanel}>
        <div style={styles.detailsHeader}>
          <div>
            <h3 style={styles.bankName}>
              {bank.bankName || "Bank account not added"}
            </h3>
            <p style={styles.bankSubtitle}>
              {bank.branch || "Branch not provided"}
            </p>
          </div>

          <span
            style={{
              ...styles.statusBadge,
              background: bank.bankDetailsSubmitted ? "#dcfce7" : "#f3f4f6",
              color: bank.bankDetailsSubmitted ? "#166534" : "#4b5563",
            }}
          >
            {bank.bankDetailsSubmitted ? "Details submitted" : "Not submitted"}
          </span>
        </div>

        <div style={styles.detailsGrid}>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>Account holder</span>
            <span style={styles.detailValue}>
              {bank.accountHolderName || "Not provided"}
            </span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>Account number</span>
            <span style={styles.detailValue}>
              {bank.accountLast4
                ? `•••• •••• ${bank.accountLast4}`
                : "Not available"}
            </span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>IFSC code</span>
            <span style={styles.detailValue}>
              {bank.ifscCode || "Not provided"}
            </span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>Bank branch</span>
            <span style={styles.detailValue}>
              {bank.branch || "Not provided"}
            </span>
          </div>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formHeading}>
            <h3 style={styles.formTitle}>Request a bank-detail change</h3>
            <p style={styles.subtitle}>
              Enter the account details carefully. The request is sent to the
              server for processing.
            </p>
          </div>

          <div style={styles.formGrid}>
            <div>
              <label style={labelStyle} htmlFor="bank-account-holder">
                Account holder name *
              </label>
              <input
                id="bank-account-holder"
                style={inputStyle}
                value={form.accountHolderName}
                onChange={(event) =>
                  updateField("accountHolderName", event.target.value)
                }
                required
                maxLength={120}
                autoComplete="name"
                disabled={submitting}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="bank-name">
                Bank name *
              </label>
              <input
                id="bank-name"
                style={inputStyle}
                value={form.bankName}
                onChange={(event) =>
                  updateField("bankName", event.target.value)
                }
                required
                maxLength={100}
                disabled={submitting}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="bank-account-number">
                Account number *
              </label>
              <input
                id="bank-account-number"
                style={inputStyle}
                value={form.accountNumber}
                onChange={(event) =>
                  updateField(
                    "accountNumber",
                    event.target.value.replace(/\D/g, ""),
                  )
                }
                required
                inputMode="numeric"
                autoComplete="off"
                minLength={6}
                maxLength={24}
                disabled={submitting}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="bank-confirm-account">
                Confirm account number *
              </label>
              <input
                id="bank-confirm-account"
                style={inputStyle}
                value={form.confirmAccountNumber}
                onChange={(event) =>
                  updateField(
                    "confirmAccountNumber",
                    event.target.value.replace(/\D/g, ""),
                  )
                }
                required
                inputMode="numeric"
                autoComplete="off"
                minLength={6}
                maxLength={24}
                disabled={submitting}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="bank-ifsc">
                IFSC code *
              </label>
              <input
                id="bank-ifsc"
                style={inputStyle}
                value={form.ifscCode}
                onChange={(event) =>
                  updateField("ifscCode", event.target.value.toUpperCase())
                }
                required
                minLength={11}
                maxLength={11}
                autoCapitalize="characters"
                autoComplete="off"
                placeholder="e.g. ABCD0123456"
                disabled={submitting}
              />
            </div>

            <div>
              <label style={labelStyle} htmlFor="bank-branch">
                Branch
              </label>
              <input
                id="bank-branch"
                style={inputStyle}
                value={form.branch}
                onChange={(event) =>
                  updateField("branch", event.target.value)
                }
                maxLength={120}
                disabled={submitting}
              />
            </div>
          </div>

          <div style={styles.formNotice}>
            Submitting this form does not itself approve a bank change or
            guarantee a payout. The backend must authenticate your request,
            validate ownership, protect sensitive account information, and
            apply the JuERP review workflow.
          </div>

          <div style={styles.actions}>
            <button
              type="button"
              style={styles.cancelButton}
              disabled={submitting}
              onClick={() => {
                setShowForm(false);
                setForm(initialForm);
                setError("");
                setSuccess("");
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              style={styles.primaryButton}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit request"}
            </button>
          </div>
        </form>
      )}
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
    marginBottom: 22,
  },
  headingGroup: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    minWidth: 0,
  },
  iconBox: {
    width: 52,
    height: 52,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#FFFAF6",
    color: "#D96510",
    borderRadius: 14,
  },
  eyebrow: {
    margin: "0 0 6px",
    color: "#D96510",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: "1.3px",
  },
  title: {
    margin: 0,
    color: "#111827",
    fontSize: 22,
    fontWeight: 750,
  },
  subtitle: {
    margin: "7px 0 0",
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 1.6,
  },
  secondaryButton: {
    border: "1px solid #fed7aa",
    background: "#FFFAF6",
    color: "#D96510",
    padding: "10px 14px",
    borderRadius: 10,
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
  },
  securityNote: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    background: "#FFFAF6",
    border: "1px solid #ffedd5",
    borderRadius: 12,
    padding: 13,
    marginBottom: 18,
  },
  securityIcon: {
    fontSize: 17,
    flexShrink: 0,
  },
  securityText: {
    margin: 0,
    fontSize: 12,
    lineHeight: 1.65,
    color: "#9a3412",
  },
  detailsPanel: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 18,
    background: "#fff",
  },
  detailsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
    paddingBottom: 16,
    borderBottom: "1px solid #f3f4f6",
  },
  bankName: {
    margin: 0,
    fontSize: 16,
    color: "#111827",
    fontWeight: 750,
  },
  bankSubtitle: {
    margin: "5px 0 0",
    color: "#6b7280",
    fontSize: 12,
  },
  statusBadge: {
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 750,
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 20,
    paddingTop: 18,
  },
  detailItem: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
    minWidth: 0,
  },
  detailLabel: {
    fontSize: 12,
    color: "#6b7280",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 650,
    color: "#1f2937",
    overflowWrap: "anywhere",
  },
  form: {
    marginTop: 22,
    paddingTop: 22,
    borderTop: "1px solid #f3f4f6",
  },
  formHeading: {
    marginBottom: 20,
  },
  formTitle: {
    margin: 0,
    fontSize: 17,
    fontWeight: 750,
    color: "#111827",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 18,
  },
  formNotice: {
    marginTop: 18,
    padding: 12,
    borderRadius: 10,
    background: "#f9fafb",
    color: "#4b5563",
    fontSize: 12,
    lineHeight: 1.7,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 20,
  },
  cancelButton: {
    border: "1px solid #e5e7eb",
    background: "#fff",
    color: "#374151",
    padding: "12px 17px",
    borderRadius: 10,
    fontWeight: 650,
    cursor: "pointer",
  },
  primaryButton: {
    border: "none",
    background: "#F47B20",
    color: "#fff",
    padding: "12px 17px",
    borderRadius: 10,
    fontWeight: 750,
    cursor: "pointer",
  },
  error: {
    marginBottom: 16,
    borderRadius: 10,
    padding: 12,
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    fontSize: 13,
    lineHeight: 1.6,
  },
  success: {
    marginBottom: 16,
    borderRadius: 10,
    padding: 12,
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#166534",
    fontSize: 13,
    lineHeight: 1.6,
  },
  muted: {
    color: "#6b7280",
    fontSize: 14,
  },
};