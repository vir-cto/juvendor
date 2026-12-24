"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { vendorApi } from "@/lib/client/vendorApi";

export default function ReferralCodeInput({ applicationId }: { applicationId?: string }) {
  const [targetId, setTargetId] = useState(applicationId ?? "");
  const [applied, setApplied] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    getDocs(query(collection(db, "vendors"), where("ownerUid", "==", user.uid)))
      .then((snap) => {
        const drafts = snap.docs.filter((d) => ["DRAFT", "REJECTED"].includes(String(d.data().vendorStatus)));
        const pick = (applicationId && drafts.find((d) => d.id === applicationId)) || drafts[0];
        if (pick) {
          setTargetId(pick.id);
          setApplied(String(pick.data().referredByCode ?? ""));
        }
      })
      .catch(() => undefined);
  }, [applicationId]);

  async function apply() {
    const user = auth.currentUser;
    if (!user || !targetId) return;

    setBusy(true);
    setMessage("");
    try {
      await vendorApi(user, "/api/vendors/referral/apply", { applicationId: targetId, code });
      setApplied(code.toUpperCase());
      setIsError(false);
      setMessage("Referral code applied.");
    } catch (err) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : "Could not apply this code.");
    } finally {
      setBusy(false);
    }
  }

  if (!targetId) return null;

  return (
    <div style={{ marginTop: 20, padding: 14, border: "1px solid #eee7e0", borderRadius: 12 }}>
      <strong style={{ fontSize: 13 }}>Have a referral code? (optional)</strong>
      {applied ? (
        <p style={{ margin: "8px 0 0", fontSize: 12, color: "#237A43" }}>Code {applied} is applied to your application.</p>
      ) : (
        <>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input
              value={code}
              maxLength={12}
              placeholder="e.g. JUK7M2QX"
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              style={{ flex: 1, padding: 10, border: "1px solid #e7e5e4", borderRadius: 9 }}
            />
            <button
              type="button"
              disabled={busy || code.length < 4}
              onClick={() => void apply()}
              style={{ padding: "10px 14px", border: 0, borderRadius: 9, background: "#f97316", color: "#fff", fontWeight: 700 }}
            >
              {busy ? "Checking..." : "Apply"}
            </button>
          </div>
          {message && <p style={{ margin: "8px 0 0", fontSize: 12, color: isError ? "#B42318" : "#237A43" }}>{message}</p>}
        </>
      )}
    </div>
  );
}