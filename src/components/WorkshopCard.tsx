"use client";

import Link from "next/link";
import type { Workshop } from "@/db";
import { CategoryArt, StarArt } from "@/components/FestivalArt";
import { TiltCard } from "@/components/interactions/Tilt";
import { IconSwap, LearnMore, LikeButton } from "@/components/interactions/MicroInteractions";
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
  "Natura e Ambiente": "bg-foglia text-white",
  Cucina: "bg-sole text-inchiostro",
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
  return (
    <TiltCard className="h-full">
      <article className="card card-colorata flex h-full flex-col gap-3 overflow-hidden !p-0">
        <div className={`h-2.5 w-full ${CATEGORIA_BARRA[w.categoria] ?? "bg-mare"}`} aria-hidden="true" />
        <div className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <span className={`badge ${CATEGORIA_COLORI[w.categoria] ?? "bg-inchiostro text-white"}`}>{w.categoria}</span>
              {soloTelefono ? (
                <span className="badge bg-sole/40 text-inchiostro">Solo telefono 📞</span>
              ) : esaurito ? (
                <span className="badge bg-red-100 text-red-700">Esaurito</span>
              ) : quasiEsaurito ? (
                <span className="badge bg-orange-100 text-orange-700">Ultimi {w.postiDisponibili} posti</span>
              ) : (
                <span className="badge bg-green-100 text-green-800">{w.postiDisponibili} posti liberi</span>
              )}
            </div>
            <span className="flex shrink-0 items-center gap-1">
              <span className="animate-wiggle inline-block">
                <CategoryArt categoria={w.categoria} className="h-10 w-10" />
              </span>
              {/* 6. Icon swap: stella vuota ↔ stella piena (salva tra i preferiti) */}
              <IconSwap
                label="Salva tra i preferiti"
                off={<StarArt className="h-5 w-5 text-inchiostro/40" />}
                on={<StarArt className="h-5 w-5 text-sole" />}
              />
            </span>
          </div>
          <h3 className="font-display text-lg font-bold leading-snug sm:text-xl">{w.titolo}</h3>
          <p className="text-sm text-inchiostro/75 leading-relaxed line-clamp-3">{w.descrizione}</p>
          {/* 19. Learn more hover: espande i dettagli del laboratorio */}
          <LearnMore
            short="Scopri di più"
            more={`Un laboratorio pratico del festival, gratuito e aperto a tutti: si impara facendo, in gruppo, con materiali e guide degli artigiani e dei volontari di Miramare. Posti limitati: ${w.postiDisponibili} su ${w.postiTotali} ancora liberi.`}
          />
          <p className="text-sm break-words">🗓️ {formatDataOra(w.dataOra)}</p>
          <p className="text-sm break-words">📍 {w.luogo}</p>
          <p className="text-xs text-inchiostro/60">
            {soloTelefono
              ? "Prenotazione solo telefonica: contatta l'assistenza."
              : `${w.postiDisponibili} / ${w.postiTotali} posti disponibili`}
          </p>
          {/* 7. Hype meter: mi piace / sono entusiasta */}
          <HypeMeter workshopId={w.id} />
          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            <Link href={`/workshops?prenota=${w.id}`} className="btn-primary flex-1">
              {soloTelefono ? "Solo telefono 📞" : esaurito ? "Posti esauriti" : "Prenota gratis"}
            </Link>
            {/* 18. Like button: cuore con conteggio persistente */}
            <LikeButton id={`workshop-${w.id}`} initialCount={(w.id * 7) % 23} />
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
