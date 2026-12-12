"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** QR personale del biglietto: il codice è il contenuto del QR. */
export default function QrCode({ value, size = 180 }: { value: string; size?: number }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, {
      margin: 1,
      width: size,
      color: { dark: "#123240", light: "#ffffff" },
    })
      .then((url) => {
        if (alive) setSrc(url);
      })
      .catch(() => {
        if (alive) setSrc(null);
      });
    return () => {
      alive = false;
    };
  }, [value, size]);

  if (!src) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl bg-inchiostro/5 font-mono text-sm font-bold"
        style={{ width: size, height: size }}
      >
        {value}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={`QR del biglietto ${value}`} width={size} height={size} className="rounded-2xl" />;
}
