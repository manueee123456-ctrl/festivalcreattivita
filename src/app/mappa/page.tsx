import type { Metadata } from "next";
import FestivalMap from "@/components/FestivalMap";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Mappa e indicazioni — Creattività, Miramare (Rimini)",
  description:
    "Mappa interattiva delle location del festival a Miramare (Rimini): Scuola Agostino Di Duccio, Parco Spina Verde, Parco del Mare. Indicazioni stradali e fermata Metromare.",
};

export default function MappaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Reveal>
        <h1 className="font-display text-4xl font-bold">🗺️ Mappa e indicazioni</h1>
        <p className="mt-2 max-w-2xl text-inchiostro/70">
          Il festival è diffuso a Miramare: tre location a pochi minuti l&apos;una dall&apos;altra,
          raggiungibili a piedi, in bici, con il Metromare o in treno (stazione di Miramare).
        </p>
      </Reveal>
      <div className="mt-8">
        <FestivalMap />
      </div>
    </div>
  );
}
