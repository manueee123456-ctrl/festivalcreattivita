"use client";

import { useState } from "react";
import { resolveSponsorLogo } from "@/lib/sponsor-logos-data";

/**
 * Logo di uno sponsor/patrocinio su sfondo bianco (come nel vecchio sito).
 * Se non c'è logo, o se l'immagine non carica, mostra solo il nome:
 * il layout della carta non si rompe mai.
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
  // I loghi in /sponsor-logos/*.webp sono incorporati in sponsor-logos-data.ts
  // (data URI), così si vedono anche se i file .webp non sono nel repo.
  const src = resolveSponsorLogo(logoUrl);

  if (!src || failed) {
    return (
      <div
        className={`flex ${heightClass} items-center justify-center rounded-xl bg-white px-3 text-center`}
      >
        <span className="font-display text-lg font-bold leading-tight text-inchiostro">
          {nome}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex ${heightClass} items-center justify-center overflow-hidden rounded-xl bg-white p-3`}
    >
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
