import type { Metadata } from "next";
import Link from "next/link";
import { db, sponsors } from "@/db";
import { asc } from "drizzle-orm";
import Reveal from "@/components/Reveal";
import SponsorLogo from "@/components/SponsorLogo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sponsor e patrocini — Creattività, Miramare (Rimini)",
  description:
    "Gli sponsor e i patrocini del festival Creattività — Festival della Didattica Creativa, Miramare (Rimini), 2–4 settembre 2027.",
};

export default async function SponsorPage() {
  let lista: (typeof sponsors.$inferSelect)[] = [];
  try {
    lista = await db.select().from(sponsors).orderBy(asc(sponsors.ordine), asc(sponsors.nome));
  } catch {
    lista = [];
  }
  const patrocini = lista.filter((s) => s.tipo === "patrocinio");
  const sponsor = lista.filter((s) => s.tipo === "sponsor");

  const organizzatori = [
    { nome: "Ci.Vi.Vo. Creattività", ruolo: "Volontari civici che organizzano il festival", tile: "border-t-danger" },
    { nome: "Scuola Agostino Di Duccio", ruolo: "Scuola secondaria di 1° grado, base del festival", tile: "border-t-mare" },
    { nome: "Istituto Comprensivo", ruolo: "Rete delle scuole del quartiere", tile: "border-t-turchese-700" },
    { nome: "Comune di Rimini", ruolo: "Comune", tile: "border-t-foglia-700" },
  ];

  return (
    <div className="overflow-x-clip">
      <div className="px-4 pb-2 pt-8 sm:pt-12">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="inline-block rounded-[3px] bg-corallo px-3 py-1.5 text-[15px] font-extrabold uppercase tracking-wide text-[#123240]">
              Festival gratuito, sostenuto dal quartiere
            </p>
            <h1 className="poster mt-4 text-6xl sm:text-7xl">Chi lo rende possibile</h1>
            <p className="mt-3 max-w-2xl text-lg text-inchiostro/75">
              Creattività esiste grazie al lavoro dei volontari, alle istituzioni che lo
              patrocinano e alle realtà locali che lo sostengono. Elenco in aggiornamento: nomi, loghi e ruoli definitivi sono quelli confermati dagli organizzatori per l’edizione 2027.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-14">
        {/* 1. Organizzatori: card chiare bordo colore (70/20/10), prima dei loghi */}
        <section className="mt-10" aria-label="Organizzatori">
          <h2 className="poster text-4xl sm:text-5xl">Organizzatori</h2>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {organizzatori.map((o, i) => (
              <Reveal key={o.nome} className="h-full">
                <article className={`tile h-full border-t-[6px] bg-surface-raised p-5 text-inchiostro ${o.tile} ${i === 1 ? "rotate-[1.5deg]" : ""}`}>
                  <h3 className="text-xl font-extrabold leading-snug">{o.nome}</h3>
                  <p className="mt-1 text-[15px] text-inchiostro/70">{o.ruolo}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 2. Patrocini: loghi veri su bianco, nomi sempre visibili */}
        <section className="mt-14" aria-label="Patrocini">
          <h2 className="poster text-4xl sm:text-5xl">Patrocini</h2>
          {patrocini.length === 0 ? (
            <p className="card mt-6">I patrocini saranno pubblicati a breve.</p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {patrocini.map((s, i) => (
                <Reveal key={s.id} className={i % 5 === 0 ? "col-span-2" : ""}>
                  <article className="tile tile-hover h-full bg-white p-3">
                    <SponsorLogo nome={s.nome} logoUrl={s.logoUrl} heightClass={i % 5 === 0 ? "h-28" : "h-24"} />
                    <h3 className="mt-2 text-[15px] font-extrabold leading-tight text-[#123240]">{s.nome}</h3>
                    <p className="text-[13px] font-bold uppercase tracking-wide text-inchiostro/70">Patrocinio</p>
                    {s.descrizione && <p className="mt-1 text-sm text-[#123240]/70">{s.descrizione}</p>}
                    {s.sitoUrl && (
                      <a className="mt-1 inline-flex min-h-[44px] items-center font-extrabold text-[#0B4F6C] underline underline-offset-2" href={s.sitoUrl} target="_blank" rel="noopener">
                        Visita il sito →
                      </a>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* 3. Sponsor: mosaico misure variate */}
        <section className="mt-14" aria-label="Sponsor">
          <h2 className="poster text-4xl sm:text-5xl">Sponsor</h2>
          {sponsor.length === 0 ? (
            <p className="card mt-6">Ancora nessuno sponsor: vuoi sostenere il festival?</p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {sponsor.map((s, i) => (
                <Reveal key={s.id} className={i % 4 === 2 ? "col-span-2" : ""}>
                  <article className="tile tile-hover h-full bg-white p-3">
                    <SponsorLogo nome={s.nome} logoUrl={s.logoUrl} heightClass={i % 4 === 2 ? "h-28" : "h-24"} />
                    <h3 className="mt-2 text-[15px] font-extrabold leading-tight text-[#123240]">{s.nome}</h3>
                    <p className="text-[13px] font-bold uppercase tracking-wide text-inchiostro/70">Sponsor</p>
                    {s.descrizione && <p className="mt-1 text-sm text-[#123240]/70">{s.descrizione}</p>}
                    {s.sitoUrl && (
                      <a className="mt-1 inline-flex min-h-[44px] items-center font-extrabold text-[#0B4F6C] underline underline-offset-2" href={s.sitoUrl} target="_blank" rel="noopener">
                        Visita il sito →
                      </a>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <Reveal>
          <div className="tile mt-14 border-t-[6px] border-t-mare bg-sabbia p-6 text-inchiostro sm:p-8">
            <h2 className="poster text-4xl sm:text-5xl">Vuoi sostenere Creattività?</h2>
            <p className="mt-3 max-w-2xl text-lg text-inchiostro/80">
              Il festival è gratuito per le famiglie: ogni contributo aiuta a comprare
              materiali, organizzare laboratori e tenere tutto aperto a tutti.
            </p>
            <a className="btn-primary mt-6" href="mailto:info@creattivita-miramare.it?subject=Diventare%20sponsor%20di%20Creattivit%C3%A0">
              Scrivici per diventare sponsor
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
