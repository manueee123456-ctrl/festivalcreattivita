"use client";

import Link from "next/link";
import { LogoMark } from "@/components/FestivalArt";
import Reveal from "@/components/Reveal";
import { openCookieBanner } from "@/components/consent";

export default function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden bg-mare text-white">
      {/* Striscia mosaico FDC sopra il footer mare pieno: niente onde
          decorative, niente nome gigante, logo bianco su mare. */}
      <div className="sea-bar h-2 w-full" aria-hidden="true" />
      <Reveal>
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="poster flex items-center gap-2 text-3xl">
            <LogoMark className="h-8 w-8" /> Creattività
          </p>
          <p className="mt-2 text-white/80 text-sm leading-relaxed">
            Festival della Didattica Creativa — 2–4 settembre 2027, Miramare (Rimini).
            Gratuito, aperto a tutti, con focus su ragazze e ragazzi dai 10 ai 14 anni e famiglie.
          </p>
        </div>
        <div>
          <p className="font-bold mb-2">Luoghi</p>
          <ul className="text-white/80 text-sm space-y-1">
            <li>Scuola Agostino Di Duccio — Viale Parigi</li>
            <li>Parco Spina Verde</li>
            <li>Parco del Mare — Lungomare</li>
          </ul>
          <p className="mt-4 text-sm"><Link className="underline" href="/mappa">Mappa e indicazioni →</Link></p>
        </div>
        <div>
          <p className="font-bold mb-2">Organizzato da</p>
          <ul className="text-white/80 text-sm space-y-1">
            <li>Volontari civici Ci.Vi.Vo. “Creattività”</li>
            <li>Scuola Secondaria di 1° grado Agostino Di Duccio</li>
            <li>Istituto Comprensivo · Comune di Rimini</li>
            <li>Artigiani e realtà locali</li>
          </ul>
          <p className="mt-4 text-sm"><Link className="underline" href="/workshops">Prenota un laboratorio →</Link></p>
        </div>
        <div>
          <p className="font-bold mb-2">Il festival</p>
          <ul className="text-white/80 text-sm space-y-1">
            <li><Link className="underline" href="/annunci">Bacheca annunci</Link></li>
            <li><Link className="underline" href="/sponsor">Sponsor e patrocini</Link></li>
            <li><Link className="underline" href="/diario">Diario del festival</Link></li>
            <li><Link className="underline" href="/valigia">Valigia del partecipante</Link></li>
            <li><Link className="underline" href="/backstage">Backstage segreto</Link></li>
          </ul>
          <p className="font-bold mt-4 mb-2">Privacy, cookie e termini</p>
          <ul className="text-white/80 text-sm space-y-1">
            <li><Link className="underline" href="/privacy">Informativa privacy</Link></li>
            <li><Link className="underline" href="/cookie">Cookie policy</Link></li>
            <li><Link className="underline" href="/termini">Termini e condizioni</Link></li>
            <li>
              <button type="button" className="underline" onClick={openCookieBanner}>
                Preferenze cookie
              </button>
            </li>
          </ul>
        </div>
      </div>
      </Reveal>
      <div className="border-t-2 border-white/15 px-4 py-4 text-center text-[13px] font-bold text-white/75">
        Creattività — Miramare (Rimini) · Imparare facendo · Ingresso gratuito
      </div>
    </footer>
  );
}
