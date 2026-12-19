import type { Metadata } from "next";
import FestivalMap from "@/components/FestivalMap";
import PercorsoLuoghi from "@/components/PercorsoLuoghi";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Mappa e indicazioni — Creattività, Miramare (Rimini)",
  description:
    "Mappa interattiva delle location del festival a Miramare (Rimini): Scuola Agostino Di Duccio, Parco Spina Verde, Parco del Mare. Indicazioni stradali e fermata Metromare.",
};

export default function MappaPage() {
  return (
    <div className="overflow-x-clip">
      <div className="px-4 pb-2 pt-8 sm:pt-12">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="inline-block rounded-[3px] bg-corallo px-3 py-1.5 text-[15px] font-extrabold uppercase tracking-wide text-[#123240]">
              Miramare · Rimini · a piedi dal Metromare
            </p>
            <h1 className="poster mt-4 text-6xl sm:text-7xl">Mappa e indicazioni</h1>
            <p className="mt-3 max-w-2xl text-lg text-inchiostro/75">
              Il festival è diffuso a Miramare: scuola, parco e mare a pochi minuti
              l&apos;uno dall&apos;altro, raggiungibili a piedi, in bici, con il Metromare
              o in treno (stazione di Miramare).
            </p>
          </Reveal>
        </div>
      </div>
      <section className="bg-cielo/60">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="poster text-4xl sm:text-5xl">Il percorso: scuola, parco, mare</h2>
          <p className="mt-2 text-[15px] font-bold text-inchiostro/70">
            Tempi a piedi approssimativi dalla fermata Metromare di Miramare.
          </p>
          <div className="mt-10">
            <PercorsoLuoghi />
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <FestivalMap />
      </div>
    </div>
  );
}
