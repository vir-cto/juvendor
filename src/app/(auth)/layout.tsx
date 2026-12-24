
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    default: "Account Access",
    template: "%s | JuVendor",
  },
  description: "Secure phone verification for JuVendor partners.",
  robots: {
    index: false,
    follow: false,
  },
};

type AuthLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="auth-shell">
      <header className="auth-header">
        <Link href="/" className="brand" aria-label="JuVendor home">
          <span className="brand-mark">J</span>
          <span className="brand-copy">
            <strong>JuVendor</strong>
            <span>PARTNER PORTAL</span>
          </span>
        </Link>

        <Link href="/" className="auth-home-link">
          Back to home <span aria-hidden="true">→</span>
        </Link>
      </header>

      <section className="auth-content">{children}</section>

      <footer className="auth-footer">
        <p>
          © {new Date().getFullYear()} JuONE Ecosystem. All rights reserved.
        </p>
        <p>Secure access for JuVendor partners.</p>
      </footer>
    </main>
  );
}
