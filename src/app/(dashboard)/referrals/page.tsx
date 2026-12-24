
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { ui } from "@/lib/ui/pageStyles";
import { vendorApi } from "@/lib/client/vendorApi";
import {
  describeRequirement,
  parseReferralConfig,
  rewardFor,
  type ReferralConfig,
} from "@/lib/referrals/config";

type Row = {
  id: string;
  name: string;
  moduleId: string;
  status: string;
  rewardPaise: number;
  reason: string;
};

const LABELS: Record<string, { text: string; className: string }> = {
  PENDING: { text: "In progress", className: "pending" },
  QUALIFIED: { text: "Qualified, on hold", className: "qualified" },
  CREDITED: { text: "Paid to you", className: "credited" },
  REJECTED: { text: "Not eligible", className: "rejected" },
  EXPIRED: { text: "Expired", className: "expired" },
};

const rupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function ReferralsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [config, setConfig] = useState<ReferralConfig | null>(null);
  const [code, setCode] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getDoc(doc(db, "system_config", "referral_program"))
      .then((snap) => setConfig(parseReferralConfig(snap.data())))
      .catch(() => setError("Unable to load the referral programme."));
  }, []);

  useEffect(() => {
    if (!user?.uid) return;

    getDoc(doc(db, "referral_profiles", user.uid))
      .then((snap) => setCode(String(snap.data()?.code ?? "")))
      .catch(() => undefined);

    return onSnapshot(
      query(
        collection(db, "referrals"),
        where("referrerUid", "==", user.uid)
      ),
      (snap) =>
        setRows(
          snap.docs.map((d) => ({
            id: d.id,
            name:
              String(d.data().referredBusinessName ?? "") || "New vendor",
            moduleId: String(d.data().referredModuleId ?? ""),
            status: String(d.data().status ?? "PENDING"),
            rewardPaise: Number(d.data().rewardPaise ?? 0),
            reason: String(d.data().rejectionReason ?? ""),
          }))
        ),
      () => setError("Unable to load your referrals.")
    );
  }, [user?.uid]);

  const totals = useMemo(
    () => ({
      earned: rows
        .filter((r) => r.status === "CREDITED")
        .reduce((s, r) => s + r.rewardPaise, 0),
      coming: rows
        .filter(
          (r) => r.status === "PENDING" || r.status === "QUALIFIED"
        )
        .reduce((s, r) => s + r.rewardPaise, 0),
    }),
    [rows]
  );

  async function getCode() {
    if (!user || !applicationId) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const { serverTimestamp, setDoc } = await import("firebase/firestore");
      const codeValue = `JU${user.uid.slice(0, 8).toUpperCase()}`;
      await setDoc(doc(db, "referral_profiles", user.uid), {
        uid: user.uid,
        applicationId,
        code: codeValue,
        role: "VENDOR",
        updatedAt: serverTimestamp(),
      }, { merge: true });
      await setDoc(doc(db, "referral_codes", codeValue), {
        code: codeValue,
        ownerUid: user.uid,
        role: "VENDOR",
        applicationId,
      }, { merge: true });
      setCode(codeValue);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create your code."
      );
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const text = `Join JuVendor as a partner with my referral code ${code}.`;

    setSuccess("");
    setError("");

    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // Fall back to copying
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setSuccess("Copied. Paste it into a message.");
    } catch {
      setError("Could not copy. Share the code manually.");
    }
  }

  const programmeOn = config?.enabled === true;

  return (
    <main className="referral-page" style={ui.page}>
      <style jsx>{`
        .referral-page {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding-bottom: 32px;
          color: #17243a;
        }

        .page-heading {
          margin-bottom: 26px;
        }

        .eyebrow {
          color: #f47719;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .page-description {
          color: #718096;
          font-size: 14px;
          line-height: 1.7;
          max-width: 620px;
          margin-top: 8px;
        }

        .alert {
          padding: 13px 16px;
          border-radius: 12px;
          margin-bottom: 18px;
          font-size: 13px;
          font-weight: 600;
        }

        .error-alert {
          background: #fff1f0;
          border: 1px solid #ffd5d2;
          color: #c0392b;
        }

        .success-alert {
          background: #ecfdf3;
          border: 1px solid #bbf7d0;
          color: #16834a;
        }

        .referral-hero {
          position: relative;
          overflow: hidden;
          background: linear-gradient(125deg, #07152d 0%, #102c50 100%);
          border-radius: 20px;
          padding: 30px;
          color: white;
          margin-bottom: 22px;
          box-shadow: 0 10px 28px rgba(7, 21, 45, 0.12);
        }

        .hero-decoration {
          position: absolute;
          width: 210px;
          height: 210px;
          border: 35px solid rgba(255, 255, 255, 0.045);
          border-radius: 50%;
          right: -55px;
          top: -90px;
          pointer-events: none;
        }

        .hero-content {
          position: relative;
          z-index: 1;
        }

        .hero-tag {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(244, 119, 25, 0.16);
          color: #ffb36f;
          padding: 7px 11px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          margin-bottom: 14px;
        }

        .hero-title {
          font-size: 24px;
          font-weight: 800;
          margin: 0 0 8px;
        }

        .hero-description {
          color: #c6d2e1;
          font-size: 13px;
          line-height: 1.6;
          margin: 0 0 22px;
          max-width: 540px;
        }

        .code-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          max-width: 650px;
          padding: 14px 16px;
          background: rgba(255, 255, 255, 0.09);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 13px;
        }

        .code-label {
          color: #aebed1;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 5px;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }

        .code-value {
          color: white;
          font-size: 25px;
          font-weight: 800;
          letter-spacing: 2px;
          overflow-wrap: anywhere;
        }

        .primary-button {
          border: none;
          border-radius: 10px;
          padding: 12px 20px;
          background: #f47719;
          color: white;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s, transform 0.2s;
        }

        .primary-button:hover {
          background: #df650d;
          transform: translateY(-1px);
        }

        .primary-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .reward-info {
          margin-top: 18px;
          color: #d3deeb;
          font-size: 12px;
          line-height: 1.8;
        }

        .reward-info strong {
          color: white;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 22px;
        }

        .stat-card {
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 16px;
          padding: 22px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 4px 14px rgba(15, 35, 65, 0.035);
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          flex-shrink: 0;
        }

        .earned-icon {
          color: #16834a;
          background: #eaf8ef;
        }

        .coming-icon {
          color: #e87516;
          background: #fff3e8;
        }

        .stat-label {
          color: #758197;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 6px;
        }

        .stat-value {
          color: #10213b;
          font-size: 23px;
          font-weight: 800;
          line-height: 1.2;
        }

        .section-card {
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 14px rgba(15, 35, 65, 0.035);
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .section-title {
          margin: 0;
          color: #10213b;
          font-size: 17px;
          font-weight: 800;
        }

        .count-label {
          background: #f1f5f9;
          color: #64748b;
          border-radius: 30px;
          padding: 5px 10px;
          font-size: 11px;
          font-weight: 700;
        }

        .referral-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding: 17px 0;
          border-top: 1px solid #edf1f5;
        }

        .referral-name {
          color: #17243a;
          font-size: 14px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .referral-meta {
          color: #8793a5;
          font-size: 12px;
          margin-top: 7px;
          text-transform: capitalize;
          line-height: 1.5;
        }

        .status-badge {
          display: inline-block;
          margin-left: 8px;
          padding: 5px 9px;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 800;
          vertical-align: middle;
        }

        .pending,
        .qualified {
          background: #fff5df;
          color: #a96a08;
        }

        .credited {
          background: #e9f8ef;
          color: #16834a;
        }

        .rejected,
        .expired {
          background: #fff0ef;
          color: #c24138;
        }

        .reward-value {
          color: #10213b;
          font-size: 15px;
          font-weight: 800;
          white-space: nowrap;
        }

        .empty-state {
          padding: 36px 16px;
          text-align: center;
          border: 1px dashed #d8e0ea;
          border-radius: 13px;
          background: #fafcff;
        }

        .empty-icon {
          width: 54px;
          height: 54px;
          margin: 0 auto 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff1e6;
          color: #f47719;
          border-radius: 16px;
          font-size: 24px;
        }

        .empty-title {
          color: #25344c;
          font-size: 14px;
          font-weight: 800;
          margin-bottom: 6px;
        }

        .empty-description {
          color: #8793a5;
          font-size: 12px;
          line-height: 1.6;
        }

        .programme-off {
          margin-bottom: 20px;
        }

        @media (max-width: 650px) {
          .referral-hero {
            padding: 23px 18px;
            border-radius: 16px;
          }

          .hero-title {
            font-size: 21px;
          }

          .code-box {
            align-items: flex-start;
            flex-direction: column;
          }

          .code-value {
            font-size: 22px;
          }

          .primary-button {
            width: 100%;
          }

          .stats-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .stat-card {
            padding: 18px;
          }

          .section-card {
            padding: 18px;
          }

          .referral-row {
            align-items: flex-start;
          }

          .referral-name {
            display: block;
          }

          .status-badge {
            margin: 7px 0 0;
          }

          .reward-value {
            font-size: 13px;
          }
        }

        @media (max-width: 380px) {
          .stat-value {
            font-size: 20px;
          }

          .code-value {
            font-size: 19px;
          }
        }
      `}</style>

      <div className="page-heading">
        <div className="eyebrow">JUONE PARTNER PROGRAM</div>
        <h1 style={ui.title}>Refer and Earn</h1>
        <p className="page-description">
          Invite other businesses to join JUONE. Earn rewards when they
          complete the required steps and become active partners.
        </p>
      </div>

      {error && (
        <div className="alert error-alert" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert success-alert" role="status">
          {success}
        </div>
      )}

      {config && !programmeOn && (
        <div className="alert error-alert programme-off">
          The referral programme is not running right now.
        </div>
      )}

      {programmeOn && config && (
        <section className="referral-hero">
          <div className="hero-decoration" />
          <div className="hero-content">
            <div className="hero-tag">✦ Referral rewards</div>

            <h2 className="hero-title">Grow your network. Earn rewards.</h2>

            <p className="hero-description">
              Share your unique referral code with other businesses and
              earn rewards when they join and meet the programme requirements.
            </p>

            <div className="code-box">
              <div>
                <div className="code-label">Your referral code</div>
                {code ? (
                  <div className="code-value">{code}</div>
                ) : (
                  <div className="code-value">Not generated yet</div>
                )}
              </div>

              {code ? (
                <button
                  className="primary-button"
                  onClick={() => void share()}
                >
                  Share code ↗
                </button>
              ) : (
                <button
                  className="primary-button"
                  disabled={busy}
                  onClick={() => void getCode()}
                >
                  {busy ? "Creating..." : "Get my code"}
                </button>
              )}
            </div>

            <div className="reward-info">
              <strong>Reward per business:</strong>{" "}
              {rupees(config.defaultRewardPaise)}
              {Object.keys(config.moduleRewards).length > 0 && (
                <>
                  {" "}(
                  {Object.keys(config.moduleRewards).map((m, i) => (
                    <span key={m}>
                      {i > 0 && ", "}
                      {m.replaceAll("_", " ").toLowerCase()}:{" "}
                      {rupees(rewardFor(config, m))}
                    </span>
                  ))}
                  )
                </>
              )}
              <div>{describeRequirement(config)}</div>
            </div>
          </div>
        </section>
      )}

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon earned-icon">₹</div>
          <div>
            <div className="stat-label">Total earned</div>
            <div className="stat-value">{rupees(totals.earned)}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon coming-icon">◷</div>
          <div>
            <div className="stat-label">Coming up</div>
            <div className="stat-value">{rupees(totals.coming)}</div>
          </div>
        </div>
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h2 className="section-title">Your referrals</h2>
          <span className="count-label">{rows.length} referrals</span>
        </div>

        {rows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">♧</div>
            <div className="empty-title">No referrals yet</div>
            <div className="empty-description">
              Your referred businesses will appear here once they join using
              your referral code.
            </div>
          </div>
        ) : (
          rows.map((r) => {
            const label = LABELS[r.status] ?? {
              text: r.status,
              className: "pending",
            };

            return (
              <div key={r.id} className="referral-row">
                <div>
                  <div className="referral-name">
                    {r.name}
                    <span className={`status-badge ${label.className}`}>
                      {label.text}
                    </span>
                  </div>

                  <div className="referral-meta">
                    {r.moduleId.replaceAll("_", " ")}
                    {r.reason &&
                      ` · ${r.reason.replaceAll("_", " ").toLowerCase()}`}
                  </div>
                </div>

                <strong className="reward-value">
                  {rupees(r.rewardPaise)}
                </strong>
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}
