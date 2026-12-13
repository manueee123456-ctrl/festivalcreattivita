"use client";

import { useState } from "react";

/**
 * Logo di uno sponsor/patrocinio su sfondo bianco (come nel vecchio sito).
 * I loghi incorporati sono serviti da /api/sponsor-logo/<nome>.webp:
 * le data URI restano sul server, fuori dal bundle JS.
 * Se non c'è logo, o se l'immagine non carica, mostra solo il nome.
 */
export default function SponsorLogo({
  nome,
  logoUrl,
  heightClass = "h-24",
}: {
  nome: string;
  logoUrl?: string | null;
  heightClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = !logoUrl
    ? null
    : logoUrl.startsWith("/sponsor-logos/")
      ? `/api/sponsor-logo/${logoUrl.slice("/sponsor-logos/".length)}`
      : logoUrl;

  if (!src || failed) {
    return (
      <div className={`flex ${heightClass} items-center justify-center rounded-xl bg-white px-3 text-center`}>
        <span className="font-display text-lg font-bold leading-tight text-[#123240]">{nome}</span>
      </div>
    );
  }

  return (
    <div className={`flex ${heightClass} items-center justify-center overflow-hidden rounded-xl bg-white p-3`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`Logo ${nome}`}
        loading="lazy"
        onError={() => setFailed(true)}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}
