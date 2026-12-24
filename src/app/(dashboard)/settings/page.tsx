
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  doc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type VendorSettingsData = {
  businessName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  selectedModule?: string;
  vendorStatus?: string;
  accountStatus?: string;
  onboardingStep?: string;
};

const settingsLinks = [
  {
    title: "Business profile",
    description: "Manage your contact details and business information.",
    href: "/settings/profile",
    icon: "◉",
  },
  {
    title: "Banking details",
    description: "View your registered payout account and request changes.",
    href: "/settings/banking",
    icon: "₹",
  },
  {
    title: "Documents",
    description: "Review uploaded documents and their verification status.",
    href: "/settings/documents",
    icon: "▤",
  },
  {
    title: "Notifications",
    description: "Configure order, booking, payment, and account alerts.",
    href: "/settings/notifications",
    icon: "♧",
  },
];

function pretty(value: string | undefined): string {
  if (!value) return "Not available";
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function SettingsPage() {
  const { user, applicationId } = useVendorDashboard();
  const [vendor, setVendor] = useState<VendorSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    return onSnapshot(
      doc(db, "vendors", applicationId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setVendor(null);
          setError("The vendor application could not be found.");
        } else {
          const data = snapshot.data();

          if (data.ownerUid !== user.uid) {
            setVendor(null);
            setError("You do not have access to this vendor application.");
          } else {
            setVendor({
              businessName: data.businessName ?? "",
              fullName: data.fullName ?? "",
              email: data.email ?? user.email ?? "",
              phone: data.phone ?? "",
              selectedModule: data.selectedModule ?? data.moduleId ?? "",
              vendorStatus: data.vendorStatus ?? "DRAFT",
              accountStatus: data.accountStatus ?? "INACTIVE",
              onboardingStep: data.onboardingStep ?? "",
            });
            setError("");
          }
        }

        setLoading(false);
      },
      () => {
        setError("Unable to load settings. Please check your access and try again.");
        setLoading(false);
      }
    );
  }, [user?.uid, user?.email, applicationId]);

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <div style={styles.eyebrow}>ACCOUNT MANAGEMENT</div>
          <h1 style={styles.title}>Settings</h1>
          <p style={styles.subtitle}>
            Manage your vendor profile, banking information, documents, and
            notification preferences.
          </p>
        </div>
        <div style={styles.avatar}>
          {(vendor?.businessName || vendor?.fullName || "V")
            .trim()
            .charAt(0)
            .toUpperCase()}
        </div>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <section style={styles.profileCard}>
        <div style={styles.profileIcon}>
          {(vendor?.businessName || vendor?.fullName || "V")
            .trim()
            .charAt(0)
            .toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={styles.muted}>CURRENT VENDOR APPLICATION</div>
          <h2 style={styles.businessName}>
            {loading ? "Loading profile..." : vendor?.businessName || vendor?.fullName || "Vendor profile"}
          </h2>
          <div style={styles.contactLine}>
            {vendor?.email || user?.email || "Email not added"}
            {vendor?.phone ? ` · ${vendor.phone}` : ""}
          </div>
          <div style={styles.chips}>
            <span style={styles.chip}>{pretty(vendor?.selectedModule)}</span>
            <span style={styles.chip}>{pretty(vendor?.vendorStatus)}</span>
            <span style={styles.chip}>{pretty(vendor?.accountStatus)}</span>
          </div>
        </div>
        <Link href="/settings/profile" style={styles.editButton}>
          Edit profile
        </Link>
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Account preferences</h2>
        <p style={styles.sectionSubtitle}>
          Choose a section to view or update your information.
        </p>

        <div style={styles.linkGrid}>
          {settingsLinks.map((item) => (
            <Link href={item.href} key={item.href} style={styles.linkCard}>
              <div style={styles.linkIcon}>{item.icon}</div>
              <div style={{ flex: 1 }}>
                <h3 style={styles.linkTitle}>{item.title}</h3>
                <p style={styles.linkDescription}>{item.description}</p>
              </div>
              <span style={styles.arrow}>→</span>
            </Link>
          ))}
        </div>
      </section>

      <section style={styles.securityNote}>
        <strong>Account security</strong>
        <p>
          Vendor activation, document approval, joining-fee verification, and
          payout approval are managed by JuERP. Editing your profile or
          uploading a document does not activate your account or approve a
          document.
        </p>
      </section>
    </main>
  );
}


const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100%",
    padding: 28,
    background: "#F5F7FB",
    color: "#07152D",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 18,
    marginBottom: 25,
    padding: 25,
    borderRadius: 16,
    background: "linear-gradient(115deg, #07152D, #17365F)",
    color: "#FFFFFF",
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 850,
    letterSpacing: 1.4,
    color: "#FFAD70",
  },
  title: {
    fontSize: 30,
    fontWeight: 850,
    margin: "8px 0",
    color: "#FFFFFF",
  },
  subtitle: {
    color: "#D5DEEB",
    fontSize: 13,
    lineHeight: 1.7,
    maxWidth: 650,
    margin: 0,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 16,
    background: "#F47719",
    color: "#FFFFFF",
    display: "grid",
    placeItems: "center",
    fontWeight: 850,
    fontSize: 22,
    flexShrink: 0,
  },
  profileCard: {
    display: "flex",
    alignItems: "center",
    gap: 18,
    flexWrap: "wrap",
    background: "#FFFFFF",
    border: "1px solid #E4EAF2",
    borderRadius: 15,
    padding: 22,
    marginBottom: 29,
    boxShadow: "0 3px 12px rgba(7,21,45,.035)",
  },
  profileIcon: {
    width: 58,
    height: 58,
    borderRadius: 15,
    background: "#FFF0E2",
    color: "#F47719",
    display: "grid",
    placeItems: "center",
    fontWeight: 850,
    fontSize: 23,
    flexShrink: 0,
  },
  muted: {
    color: "#8792A3",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: 1,
  },
  businessName: {
    margin: "7px 0",
    fontSize: 20,
    fontWeight: 850,
    color: "#07152D",
    overflowWrap: "anywhere",
  },
  contactLine: {
    color: "#718096",
    fontSize: 12,
    lineHeight: 1.7,
    overflowWrap: "anywhere",
  },
  chips: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 13,
  },
  chip: {
    borderRadius: 20,
    background: "#EDF3FA",
    color: "#315477",
    padding: "6px 10px",
    fontSize: 10,
    fontWeight: 800,
  },
  editButton: {
    display: "inline-flex",
    justifyContent: "center",
    alignItems: "center",
    textDecoration: "none",
    color: "#FFFFFF",
    background: "#F47719",
    borderRadius: 9,
    padding: "11px 16px",
    fontSize: 12,
    fontWeight: 850,
    marginLeft: "auto",
  },
  section: {
    marginBottom: 27,
  },
  sectionTitle: {
    margin: "0 0 7px",
    fontSize: 18,
    fontWeight: 850,
    color: "#07152D",
  },
  sectionSubtitle: {
    color: "#718096",
    fontSize: 12,
    lineHeight: 1.6,
    margin: "0 0 17px",
  },
  linkGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
    gap: 15,
  },
  linkCard: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    padding: 19,
    border: "1px solid #E4EAF2",
    borderRadius: 13,
    background: "#FFFFFF",
    textDecoration: "none",
    color: "#07152D",
    minWidth: 0,
    boxShadow: "0 3px 12px rgba(7,21,45,.025)",
    transition: "border-color .2s, transform .2s",
  },
  linkIcon: {
    width: 46,
    height: 46,
    display: "grid",
    placeItems: "center",
    borderRadius: 12,
    background: "#FFF0E2",
    color: "#F47719",
    fontWeight: 850,
    fontSize: 20,
    flexShrink: 0,
  },
  linkTitle: {
    fontSize: 14,
    fontWeight: 850,
    margin: "0 0 6px",
    color: "#07152D",
  },
  linkDescription: {
    fontSize: 11,
    lineHeight: 1.7,
    color: "#718096",
    margin: 0,
  },
  arrow: {
    color: "#F47719",
    fontSize: 22,
    fontWeight: 850,
    marginLeft: "auto",
    flexShrink: 0,
  },
  securityNote: {
    padding: 19,
    borderRadius: 12,
    background: "#FFF4E8",
    border: "1px solid #F9D8B6",
    color: "#8D4A0B",
    fontSize: 12,
    lineHeight: 1.8,
  },
  error: {
    padding: 13,
    background: "#FFF0F0",
    color: "#B42318",
    border: "1px solid #F0C3C3",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 16,
  },
};
