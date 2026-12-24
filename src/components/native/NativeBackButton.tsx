"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isNativeApp } from "@/lib/native/phoneAuth";

const ROOT_SCREENS = ["/", "/login", "/dashboard"];

export default function NativeBackButton() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isNativeApp()) return;

    let cancelled = false;
    let remove: (() => Promise<void>) | undefined;

    import("@capacitor/app")
      .then(({ App }) =>
        App.addListener("backButton", () => {
          if (ROOT_SCREENS.includes(pathname)) {
            void App.exitApp();
          } else {
            router.back();
          }
        })
      )
      .then((handle) => {
        if (cancelled) void handle.remove();
        else remove = () => handle.remove();
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      void remove?.();
    };
  }, [pathname, router]);

  return null;
}