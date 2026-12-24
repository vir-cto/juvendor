
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/login");
    }, 2200);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="relative flex min-h-screen min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#07152D] px-6 text-center select-none">

      {/* Background gradient and glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 0% 0%, rgba(255, 105, 0, 0.48), transparent 25%),
            radial-gradient(ellipse at 100% 100%, rgba(0, 75, 255, 0.55), transparent 30%),
            linear-gradient(135deg, #07152D 0%, #06132B 55%, #071B43 100%)
          `,
        }}
      />

      {/* Decorative curved contour lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.13]"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#8BA9D0" strokeWidth="0.8">
          <path d="M-100 690 C-20 620 70 620 125 690 S245 760 310 690" />
          <path d="M-100 710 C-20 640 70 640 125 710 S245 780 310 710" />
          <path d="M-100 730 C-20 660 70 660 125 730 S245 800 310 730" />
          <path d="M-100 750 C-20 680 70 680 125 750 S245 820 310 750" />
          <path d="M-100 770 C-20 700 70 700 125 770 S245 840 310 770" />
        </g>
      </svg>

      {/* Center branding */}
      <section className="relative z-10 flex flex-col items-center">

        {/* JUONE logo */}
        <div className="relative mb-7 flex h-36 w-36 items-center justify-center overflow-hidden rounded-[30px] bg-[#07152D] shadow-[0_12px_45px_rgba(0,0,0,0.45)] sm:h-40 sm:w-40">

          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-transparent to-blue-600/30" />

          <Image
            src="/logo.png"
            alt="JUOne Vendor Logo"
            fill
            priority
            sizes="160px"
            className="relative z-10 object-cover"
          />
        </div>

        {/* Brand name */}
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          JUOne Vendor
        </h1>

        {/* Tagline */}
        <p className="mt-3 text-sm font-medium tracking-wide text-slate-200 sm:text-base">
          One Partner App. Many Services.
        </p>

        {/* Loading dots */}
        <div className="mt-12 flex items-center justify-center gap-2">
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#F47719]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-blue-400 [animation-delay:0.2s]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-white [animation-delay:0.4s]" />
        </div>

      </section>
    </main>
  );
}
