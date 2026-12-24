
"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type BankDetails = {
  accountHolderName: string;
  bankName: string;
  branch: string;
  ifsc: string;
  accountLast4: string;
  bankDetailsSubmitted: boolean;
  bankChangeRequestStatus: string;
};

const emptyBank: BankDetails = {
  accountHolderName: "",
  bankName: "",
  branch: "",
  ifsc: "",
  accountLast4: "",
  bankDetailsSubmitted: false,
  bankChangeRequestStatus: "",
};

export default function SettingsBankingPage() {
  const { user, applicationId } = useVendorDashboard();

  const [bank, setBank] = useState<BankDetails>(emptyBank);
  const [holderName, setHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [branch, setBranch] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    return onSnapshot(
      doc(db, "vendors", applicationId),
      (snapshot) => {
        if (!snapshot.exists() || snapshot.data().ownerUid !== user.uid) {
          setError("Your vendor application could not be accessed.");
          setLoading(false);
          return;
        }

        const data = snapshot.data();
        const saved: BankDetails = {
          accountHolderName: String(
            data.bankAccountHolder ?? data.accountHolderName ?? ""
          ),
          bankName: String(data.bankName ?? ""),
          branch: String(data.bankBranch ?? data.branch ?? ""),
          ifsc: String(data.bankIfsc ?? data.ifsc ?? ""),
          accountLast4: String(
            data.bankAccountLast4 ?? data.accountLast4 ?? data.bankLast4 ?? ""
          ),
          bankDetailsSubmitted: Boolean(data.bankDetailsSubmitted),
          bankChangeRequestStatus: String(
            data.bankChangeRequestStatus ?? ""
          ),
        };

        setBank(saved);
        setHolderName(saved.accountHolderName);
        setBankName(saved.bankName);
        setBranch(saved.branch);
        setIfsc(saved.ifsc);
        setLoading(false);
        setError("");
      },
      () => {
        setError("Unable to load banking details.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || !applicationId) {
      setError("Your session or vendor application is unavailable.");
      return;
    }

    const cleanAccount = accountNumber.replace(/\s/g, "");
    const cleanConfirmation = confirmAccountNumber.replace(/\s/g, "");
    const cleanIfsc = ifsc.trim().toUpperCase();

    if (!holderName.trim() || !bankName.trim() || !branch.trim()) {
      setError("Enter the account holder, bank name, and branch.");
      return;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      setError("Enter a valid IFSC code.");
      return;
    }

    if (!/^\d{9,18}$/.test(cleanAccount)) {
      setError("Enter a valid bank account number containing 9–18 digits.");
      return;
    }

    if (cleanAccount !== cleanConfirmation) {
      setError("The account numbers do not match.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const token = await user.getIdToken();

      const response = await fetch("/api/vendors/banking/change-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          applicationId,
          accountHolderName: holderName.trim(),
          bankName: bankName.trim(),
          branch: branch.trim(),
          ifsc: cleanIfsc,
          accountNumber: cleanAccount,
          reason: reason.trim(),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || "The bank-change request could not be submitted."
        );
      }

      setAccountNumber("");
      setConfirmAccountNumber("");
      setReason("");
      setSuccess(
        "Your bank-change request was submitted. The new details will take effect only after the required review."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting your request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/settings" style={styles.backLink}>← Settings</Link>
          <div style={styles.eyebrow}>PAYOUT SETTINGS</div>
          <h1 style={styles.title}>Banking details</h1>
          <p style={styles.subtitle}>
            View your registered bank information and request a change securely.
          </p>
        </div>
      </header>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      <section style={styles.card}>
        <div style={styles.bankIcon}>₹</div>
        <h2 style={styles.sectionTitle}>Registered payout account</h2>
        {loading ? (
          <p style={styles.muted}>Loading registered details...</p>
        ) : (
          <>
            <div style={styles.detailsGrid}>
              <Detail label="Account holder" value={bank.accountHolderName} />
              <Detail label="Bank name" value={bank.bankName} />
              <Detail label="Branch" value={bank.branch} />
              <Detail label="IFSC code" value={bank.ifsc} />
              <Detail
                label="Account number"
                value={
                  bank.accountLast4
                    ? `•••• •••• ${bank.accountLast4}`
                    : "Not available"
                }
              />
              <Detail
                label="Bank details submitted"
                value={bank.bankDetailsSubmitted ? "Yes" : "Not submitted"}
              />
            </div>

            {bank.bankChangeRequestStatus && (
              <div style={styles.notice}>
                Latest bank-change request:{" "}
                <strong>
                  {bank.bankChangeRequestStatus.replaceAll("_", " ")}
                </strong>
              </div>
            )}
          </>
        )}
      </section>

      <form onSubmit={submit} style={styles.card}>
        <h2 style={styles.sectionTitle}>Request a bank account change</h2>
        <p style={styles.formDescription}>
          Submit your proposed details for review. This request does not
          immediately replace your approved payout account.
        </p>

        <div style={styles.grid}>
          <Field label="Account holder name *">
            <input
              value={holderName}
              onChange={(event) => setHolderName(event.target.value)}
              required
              maxLength={120}
              autoComplete="name"
              style={styles.input}
            />
          </Field>

          <Field label="Bank name *">
            <input
              value={bankName}
              onChange={(event) => setBankName(event.target.value)}
              required
              maxLength={120}
              style={styles.input}
            />
          </Field>

          <Field label="Branch *">
            <input
              value={branch}
              onChange={(event) => setBranch(event.target.value)}
              required
              maxLength={120}
              style={styles.input}
            />
          </Field>

          <Field label="IFSC code *">
            <input
              value={ifsc}
              onChange={(event) => setIfsc(event.target.value.toUpperCase())}
              required
              maxLength={11}
              autoCapitalize="characters"
              style={styles.input}
              placeholder="e.g. HDFC0001234"
            />
          </Field>

          <Field label="New account number *">
            <input
              value={accountNumber}
              onChange={(event) =>
                setAccountNumber(event.target.value.replace(/\D/g, ""))
              }
              required
              minLength={9}
              maxLength={18}
              inputMode="numeric"
              autoComplete="off"
              style={styles.input}
              type="password"
            />
          </Field>

          <Field label="Confirm account number *">
            <input
              value={confirmAccountNumber}
              onChange={(event) =>
                setConfirmAccountNumber(event.target.value.replace(/\D/g, ""))
              }
              required
              minLength={9}
              maxLength={18}
              inputMode="numeric"
              autoComplete="off"
              style={styles.input}
              type="password"
            />
          </Field>

          <Field label="Reason for change">
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              rows={3}
              style={{ ...styles.input, resize: "vertical" }}
              placeholder="Optional explanation"
            />
          </Field>
        </div>

        <div style={styles.securityNotice}>
          <strong>Security notice</strong>
          <p>
            Your full account number is sent only to the secured backend
            endpoint. It must not be written to browser-accessible Firestore
            documents, application logs, or analytics. The backend must
            authenticate you, verify application ownership, protect the
            account data, and record the request for JuERP review.
          </p>
        </div>

        <div style={styles.actions}>
          <Link href="/settings" style={styles.cancelButton}>Cancel</Link>
          <button type="submit" disabled={submitting || loading} style={styles.primaryButton}>
            {submitting ? "Submitting request..." : "Submit bank-change request"}
          </button>
        </div>
      </form>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}</span>
      {children}
    </label>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div style={styles.detail}>
      <div style={styles.detailLabel}>{label}</div>
      <div style={styles.detailValue}>{value || "Not available"}</div>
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
    fontSize: 11,
    fontWeight: 850,
    letterSpacing: 1.4,
    color: "#FFAD70",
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
    maxWidth: 980,
    boxSizing: "border-box",
    background: "#FFFFFF",
    border: "1px solid #E4EAF2",
    borderRadius: 15,
    padding: 24,
    marginBottom: 19,
    boxShadow: "0 3px 12px rgba(7,21,45,.035)",
  },
  bankIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    background: "#FFF0E2",
    color: "#F47719",
    display: "grid",
    placeItems: "center",
    fontSize: 22,
    fontWeight: 850,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 850,
    margin: "0 0 9px",
    color: "#07152D",
  },
  muted: {
    color: "#8792A3",
    fontSize: 12,
    lineHeight: 1.7,
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))",
    gap: 13,
    marginTop: 19,
  },
  detail: {
    padding: 15,
    borderRadius: 10,
    background: "#F8FAFD",
    border: "1px solid #E4EAF2",
    minWidth: 0,
  },
  detailLabel: {
    color: "#8792A3",
    fontSize: 10,
    fontWeight: 750,
    marginBottom: 8,
  },
  detailValue: {
    color: "#07152D",
    fontWeight: 850,
    fontSize: 13,
    overflowWrap: "anywhere",
  },
  formDescription: {
    color: "#718096",
    fontSize: 12,
    lineHeight: 1.8,
    marginBottom: 21,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))",
    gap: 18,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
  },
  label: {
    color: "#34445C",
    fontSize: 12,
    fontWeight: 750,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    minHeight: 44,
    padding: "12px 13px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    background: "#FFFFFF",
    color: "#07152D",
    fontSize: 13,
    outlineColor: "#F47719",
  },
  notice: {
    marginTop: 18,
    padding: 14,
    borderRadius: 10,
    background: "#EDF3FA",
    border: "1px solid #D7E4F3",
    color: "#315477",
    fontSize: 12,
    lineHeight: 1.8,
  },
  securityNotice: {
    marginTop: 23,
    padding: 16,
    borderRadius: 11,
    background: "#FFF4E8",
    border: "1px solid #F9D8B6",
    color: "#8D4A0B",
    fontSize: 11,
    lineHeight: 1.8,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 11,
    marginTop: 23,
    paddingTop: 19,
    borderTop: "1px solid #EDF0F5",
  },
  cancelButton: {
    display: "inline-flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "11px 17px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    color: "#34445C",
    background: "#FFFFFF",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 800,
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
