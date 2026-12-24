import Link from "next/link";

const LINKS = [
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Refund Policy", href: "/refund" },
];

export default function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px 64px", color: "#07152d", fontFamily: "Inter, Arial, sans-serif" }}>
      <p style={{ margin: 0, fontWeight: 800 }}>Legal name: JU ONE</p>
      <h1 style={{ margin: "8px 0 20px", fontSize: 32 }}>{title}</h1>
      <article style={{ fontSize: 15, lineHeight: 1.6 }}>{children}</article>
      <footer style={{ marginTop: 36, paddingTop: 16, borderTop: "1px solid #e2e8f0", fontSize: 13, color: "#475569" }}>
        <p style={{ margin: "0 0 6px", fontWeight: 800, color: "#07152d" }}>Legal name: JU ONE</p>
        <p style={{ margin: "0 0 6px" }}>
          No.4, Building No:13-6-759, Bus Stop Road, K Layout, Tirupati, Andhra Pradesh 517501
        </p>
        <p style={{ margin: "0 0 12px" }}>Email: juone.india@gmail.com · Phone: +91 9701289900</p>
        <p style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href}>{link.label}</Link>
          ))}
          <Link href="/">Back to sign in</Link>
        </p>
        <p>© 2026 JU ONE. All rights reserved.</p>
      </footer>
    </main>
  );
}
