"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

type Bill = {
  id: string;
  amountPaise: number;
  status: string;
  reference: string;
};

function label(status: string) {
  const value = status.toUpperCase();
  if (value === "PAID") return "Paid";
  if (value === "HOLD" || value === "ON_HOLD") return "Hold";
  return "Pending";
}

export default function PayoutStatusCard({ applicationId }: { applicationId: string }) {
  const [rows, setRows] = useState<Bill[]>([]);
  useEffect(() => {
    if (!applicationId) return;
    return onSnapshot(
      query(collection(db, "settlements"), where("applicationId", "==", applicationId)),
      (snapshot) => {
        setRows(snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            amountPaise: Number(data.amountPaise ?? data.netAmountPaise ?? 0),
            status: String(data.status ?? "PENDING"),
            reference: String(data.reference ?? data.referenceNumber ?? data.utr ?? ""),
          };
        }));
      },
    );
  }, [applicationId]);
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="text-sm font-bold">Payouts from JuERP</h2>
      <p className="mt-1 text-xs text-slate-500">You cannot change these. JuERP marks Pending, Hold, or Paid after the transfer.</p>
      {rows.length === 0 && <p className="mt-3 text-sm text-slate-500">No bill yet.</p>}
      <ul className="mt-3 space-y-2">
        {rows.map((row) => (
          <li key={row.id} className="text-sm">
            ₹{(row.amountPaise / 100).toFixed(2)} · {label(row.status)}
            {row.reference ? ` · ${row.reference}` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}