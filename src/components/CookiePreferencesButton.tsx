"use client";

import { openCookieBanner } from "@/components/consent";

/** Riapre il banner cookie (Preferenze): usato in /cookie e nel footer. */
export default function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={openCookieBanner}>
      Preferenze cookie
    </button>
  );
}
