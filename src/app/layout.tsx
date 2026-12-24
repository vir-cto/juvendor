// import type { Metadata } from "next";
// import "./globals.css"; // keep if you have this file
// import NativeBackButton from "@/components/native/NativeBackButton";
// import PinGate from "@/components/providers/PinGate";
// import UpdateGate from "@/components/native/UpdateGate";
// export const metadata: Metadata = {
//   title: "JUONE Vendor Portal",
//   description: "Vendor dashboard for JUONE ecosystem",
// };

// export default function RootLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <html lang="en">
//       <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
//                 <PinGate>
//           <UpdateGate>{children}</UpdateGate>
//         </PinGate>
//       </body>
//     </html>
//   );
// }








import type { Metadata, Viewport } from "next";
import "./globals.css"; // keep if you have this file
import PinGate from "@/components/providers/PinGate";
import UpdateGate from "@/components/native/UpdateGate";
import NativeBackButton from "@/components/native/NativeBackButton";
import "@/styles/juone.css";
export const metadata = {
  title: "JUOne Vendor",
  description: "JUOne Vendor - One Partner App. Many Services.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F47B20",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          // Keeps content clear of the status and gesture bars on Android 15+ (zero in a normal browser).
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <PinGate>
          <UpdateGate>
            <NativeBackButton />
            {children}
          </UpdateGate>
        </PinGate>
      </body>
    </html>
  );
}