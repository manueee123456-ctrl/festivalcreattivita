"use client";

import Link from "next/link";
import { CalendarDays, MapPin, Phone } from "lucide-react";
import type { Workshop } from "@/db";
import { CategoryArt } from "@/components/FestivalArt";
import HypeMeter from "@/components/HypeMeter";

/** Striscia in alto della card: un solo colore per categoria (palette mare). */
const CATEGORIA_BARRA: Record<string, string> = {
  "Arte e Artigianato": "bg-corallo",
  "Natura e Ambiente": "bg-foglia",
  Cucina: "bg-sole",
  "Teatro e Narrazione": "bg-mare",
  "Sport e Movimento": "bg-turchese",
  "Evento speciale": "bg-corallo",
};

export const CATEGORIA_COLORI: Record<string, string> = {
  "Arte e Artigianato": "bg-danger text-white",
  "Natura e Ambiente": "bg-foglia-700 text-white",
  Cucina: "bg-sole text-[#123240]",
  "Teatro e Narrazione": "bg-mare text-white",
  "Sport e Movimento": "bg-turchese-700 text-white",
  "Evento speciale": "bg-danger text-white",
};

export function formatDataOra(iso: string): string {
  return new Date(iso).toLocaleString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function WorkshopCard({ w }: { w: Workshop }) {
  const esaurito = w.postiDisponibili <= 0;
  const quasiEsaurito = !esaurito && w.postiDisponibili <= 5;
  const soloTelefono = w.phoneOnly === true;
  const passato = new Date(w.dataOra).getTime() <= Date.now();
  return (
    <article className="card card-colorata flex h-full flex-col gap-3 overflow-hidden !p-0">
      <div className={`h-2.5 w-full ${CATEGORIA_BARRA[w.categoria] ?? "bg-mare"}`} aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <span className={`badge ${CATEGORIA_COLORI[w.categoria] ?? "bg-mare text-white"}`}>{w.categoria}</span>
            {passato ? (
              <span className="badge bg-sabbia text-inchiostro">Già svolto</span>
            ) : soloTelefono ? (
              <span className="badge bg-sole/50 text-[#123240]">Solo telefono</span>
            ) : esaurito ? (
              <span className="badge bg-danger text-white">Esaurito</span>
            ) : quasiEsaurito ? (
              <span className="badge bg-sole text-[#123240]">Ultimi {w.postiDisponibili} posti</span>
            ) : (
              <span className="badge bg-foglia-700 text-white">{w.postiDisponibili} posti liberi</span>
            )}
          </div>
          <CategoryArt categoria={w.categoria} className="h-10 w-10 shrink-0" />
        </div>
        <h3 className="font-display text-lg font-bold leading-snug sm:text-xl">{w.titolo}</h3>
        <p className="text-sm leading-relaxed text-inchiostro/80 line-clamp-3">{w.descrizione}</p>
        <p className="flex items-center gap-2 text-sm">
          <CalendarDays className="h-4 w-4 shrink-0 text-mare" aria-hidden /> {formatDataOra(w.dataOra)}
        </p>
        <p className="flex items-center gap-2 text-sm">
          <MapPin className="h-4 w-4 shrink-0 text-mare" aria-hidden /> {w.luogo}
        </p>
        <p className="text-sm font-bold text-inchiostro/70">
          {soloTelefono
            ? "Prenotazione solo telefonica: contatta l'assistenza."
            : `${w.postiDisponibili} / ${w.postiTotali} posti disponibili`}
        </p>
        <HypeMeter workshopId={w.id} />
        <div className="mt-auto pt-2">
          {passato ? (
            <span className="btn-ghost w-full" aria-disabled="true">Laboratorio già svolto</span>
          ) : (
            <Link href={`/workshops?prenota=${w.id}`} className="btn-primary w-full">
              {soloTelefono ? (
                <><Phone className="h-4 w-4" aria-hidden /> Solo telefono</>
              ) : esaurito ? (
                "Entra in lista d'attesa"
              ) : (
                "Prenota gratis"
              )}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
