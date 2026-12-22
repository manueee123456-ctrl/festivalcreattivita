"use client";

import { useEffect, useRef, useState } from "react";
import { hasConsent, saveConsent } from "@/components/consent";
import "leaflet/dist/leaflet.css";

/**
 * Mappa interattiva delle location (Leaflet + OpenStreetMap, senza API key).
 * Le tile OSM sono contenuti di terze parti: la mappa si carica solo con il
 * consenso alla categoria "funzionalità" (banner cookie), oppure con un
 * consenso esplicito dal pulsante qui sotto. Nessun analytics.
 * Coordinate verificate via geocoding; la fermata Metromare è indicativa
 * (zona stazione di Miramare).
 */

type Luogo = {
  nome: string;
  indirizzo: string;
  lat: number;
  lon: number;
  icona: string;
  colore: string;
  nota: string;
};

export const LUOGHI_MAPPA: Luogo[] = [
  {
    nome: "Scuola Agostino Di Duccio",
    indirizzo: "Viale Parigi 9, Miramare (Rimini)",
    lat: 44.02867,
    lon: 12.61374,
    icona: "S",
    colore: "#0B4F6C",
    nota: "Base operativa e accoglienza del festival.",
  },
  {
    nome: "Parco Spina Verde",
    indirizzo: "Viale Losanna, Parco Spina Verde, Miramare (Rimini)",
    lat: 44.0326,
    lon: 12.614,
    icona: "P",
    colore: "#4A7C59",
    nota: "Cuore dei laboratori pratici all'aperto. Dalla fermata Miramare: ~7 min a piedi.",
  },
  {
    nome: "Parco del Mare (Lungomare)",
    indirizzo: "Lungomare Guido Spadazzi, Miramare (Rimini)",
    lat: 44.02852,
    lon: 12.62602,
    icona: "M",
    colore: "#0D7A86",
    nota: "Eventi conclusivi e appuntamenti serali, fronte mare. Dalla fermata Miramare: ~15 min a piedi.",
  },
  {
    nome: "Fermata Metromare — Miramare",
    indirizzo: "Miramare Station, Miramare (Rimini)",
    lat: 44.02996,
    lon: 12.6182,
    icona: "T",
    colore: "#FF6B4A",
    nota: "Metromare (Rimini–Riccione): scendi a Miramare, poi ~7 min a piedi per Scuola Di Duccio e Parco Spina Verde, ~15 min per il Parco del Mare, ~17 min per Rimini Terme.",
  },
];

function directionsUrl(l: Luogo): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${l.nome}, ${l.indirizzo}`)}`;
}

export default function FestivalMap() {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const [consenso, setConsenso] = useState(false);

  useEffect(() => {
    setConsenso(hasConsent("funzionalita"));
    const onChange = () => setConsenso(hasConsent("funzionalita"));
    window.addEventListener("creattivita:consenso", onChange);
    return () => window.removeEventListener("creattivita:consenso", onChange);
  }, []);

  useEffect(() => {
    if (!consenso) {
      const m = mapRef.current as { remove?: () => void } | null;
      m?.remove?.();
      mapRef.current = null;
      return;
    }
    if (!ref.current || mapRef.current) return;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      const map = L.map(ref.current, { scrollWheelZoom: false }).setView([44.0295, 12.6215], 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      }).addTo(map);
      for (const l of LUOGHI_MAPPA) {
        const icon = L.divIcon({
          className: "",
          html: `<span style="display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:4px;background:${l.colore};color:${l.colore === "#FF6B4A" ? "#123240" : "#fff"};font-size:16px;font-weight:800;font-family:system-ui;border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.3)">${l.icona}</span>`,
          iconSize: [38, 38],
          iconAnchor: [19, 19],
        });
        L.marker([l.lat, l.lon], { icon, title: l.nome, alt: l.nome })
          .addTo(map)
          .bindPopup(
            `<strong>${l.nome}</strong><br/>${l.indirizzo}<br/>${l.nota}<br/><a href="${directionsUrl(l)}" target="_blank" rel="noopener">Indicazioni stradali →</a>`,
          );
      }
      mapRef.current = map;
    })();
    return () => {
      cancelled = true;
    };
  }, [consenso]);

  if (!consenso) {
    return (
      <div className="card text-center">
        <h3 className="poster text-3xl">Mappa interattiva delle location</h3>
        <p className="mx-auto mt-1 max-w-xl text-sm text-inchiostro/70">
          La mappa è fornita da OpenStreetMap (terze parti, non analitiche). Per caricarla serve
          il consenso alla categoria “Funzionalità” del banner cookie. Puoi anche consultare
          le indicazioni qui sotto senza caricare la mappa.
        </p>
        <button
          type="button"
          className="btn-primary mt-4"
          onClick={() => saveConsent({ funzionalita: true })}
        >
          Carica la mappa interattiva
        </button>
        <LuoghiLista />
      </div>
    );
  }

  return (
    <div>
      <div
        ref={ref}
        className="tile h-[420px] w-full overflow-hidden border-2 border-inchiostro/15"
        role="region"
        aria-label="Mappa interattiva delle location del festival a Miramare"
      />
      <p className="mt-2 text-xs text-inchiostro/70">
        Mappa © OpenStreetMap. Tocca un segnaposto per i dettagli e le indicazioni stradali.
      </p>
      <LuoghiLista />
    </div>
  );
}

function LuoghiLista() {
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      {LUOGHI_MAPPA.map((l) => (
        <article key={l.nome} className="card !p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-[4px] poster text-xl text-white" style={{ background: l.colore }} aria-hidden>{l.icona}</span>
          <h3 className="mt-1 font-bold">{l.nome}</h3>
          <p className="text-sm font-bold text-mare">{l.indirizzo}</p>
          <p className="mt-1 text-sm text-inchiostro/70">{l.nota}</p>
          <a
            className="mt-1 inline-flex min-h-[44px] items-center font-extrabold text-mare underline underline-offset-2"
            href={directionsUrl(l)}
            target="_blank"
            rel="noopener"
          >
            Indicazioni stradali →
          </a>
        </article>
      ))}
      <article className="tile bg-mare p-5 text-white sm:col-span-2">
        <h3 className="font-bold">Come arrivare con il Metromare</h3>
        <p className="mt-1 text-sm text-white/85">
          Il Metromare (Rimini–Riccione) collega la stazione di Rimini a Riccione lungo
          la costa: scendi alla fermata <strong>Miramare</strong> e prosegui a piedi
          (~7 minuti per la Scuola Di Duccio e il Parco Spina Verde, ~15 minuti per il
          Parco del Mare, ~17 minuti per Rimini Terme). In auto: uscita A14 Rimini Sud, poi SS16 verso Riccione.
          In treno: stazione di Miramare (linea Bologna–Ancona).
        </p>
      </article>
    </div>
  );
}
