"use client";

import { useEffect, useState, type ReactNode } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { isNativeApp } from "@/lib/native/phoneAuth";

function isOlder(current: string, minimum: string): boolean {
  const a = current.split(".").map(Number);
  const b = minimum.split(".").map(Number);
  for (let i = 0; i < 3; i += 1) {
    const x = a[i] || 0;
    const y = b[i] || 0;
    if (x !== y) return x < y;
  }
  return false;
}

export default function UpdateGate({ children }: { children: ReactNode }) {
  const [block, setBlock] = useState<{ url: string; message: string } | null>(null);

  useEffect(() => {
    if (!isNativeApp()) return;
    let cancelled = false;

    (async () => {
      try {
        const { App } = await import("@capacitor/app");
        const info = await App.getInfo();
        const snap = await getDoc(doc(db, "system_config", "app_version"));
        const data = snap.data();
        const minimum = String(data?.androidMinVersion ?? "");

        if (!cancelled && minimum && isOlder(info.version, minimum)) {
          setBlock({
            url: String(data?.androidStoreUrl ?? ""),
            message: String(data?.updateMessage ?? "Please update the app to continue."),
          });
        }
      } catch {
        // If the check fails, let the vendor in rather than lock them out.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (block) {
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 10000, display: "grid", placeItems: "center", background: "#FFFAF6", padding: 24, textAlign: "center" }}>
        <div>
          <h2>Update required</h2>
          <p style={{ color: "#777" }}>{block.message}</p>
          {block.url && (
            <a href={block.url} style={{ display: "inline-block", marginTop: 12, padding: "12px 20px", background: "#f47b20", color: "#fff", borderRadius: 9, fontWeight: 800, textDecoration: "none" }}>
              Update now
            </a>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}