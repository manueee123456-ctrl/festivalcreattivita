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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Reveal>
        <h1 className="font-display text-4xl font-bold">🤝 Sponsor e patrocini</h1>
        <p className="mt-2 max-w-2xl text-inchiostro/70">
          Creattività è un festival gratuito e aperto a tutti: esiste grazie al lavoro dei
          volontari, alle istituzioni che lo patrocinano e alle realtà locali che lo sostengono.
        </p>
      </Reveal>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">Patrocini</h2>
        {patrocini.length === 0 ? (
          <p className="card mt-4">I patrocini saranno pubblicati a breve.</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {patrocini.map((s) => (
              <Reveal key={s.id} className="h-full">
                <article className="card card-colorata h-full">
                  <SponsorLogo nome={s.nome} logoUrl={s.logoUrl} />
                  <p className="badge bg-foglia text-white mt-3">Patrocinio</p>
                  <h3 className="mt-2 font-display text-xl font-bold">{s.nome}</h3>
                  {s.descrizione && <p className="mt-1 text-sm text-inchiostro/70">{s.descrizione}</p>}
                  {s.sitoUrl && (
                    <a className="mt-2 inline-block font-bold text-mare underline" href={s.sitoUrl} target="_blank" rel="noopener">
                      Visita il sito →
                    </a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">Sponsor</h2>
        {sponsor.length === 0 ? (
          <p className="card mt-4">Ancora nessuno sponsor: vuoi sostenere il festival?</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sponsor.map((s) => (
              <Reveal key={s.id} className="h-full">
                <article className="card card-colorata h-full">
                  <SponsorLogo nome={s.nome} logoUrl={s.logoUrl} />
                  <p className="badge bg-sole text-inchiostro mt-3">Sponsor</p>
                  <h3 className="mt-2 font-display text-xl font-bold">{s.nome}</h3>
                  {s.descrizione && <p className="mt-1 text-sm text-inchiostro/70">{s.descrizione}</p>}
                  {s.sitoUrl && (
                    <a className="mt-2 inline-block font-bold text-mare underline" href={s.sitoUrl} target="_blank" rel="noopener">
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
        <div className="card mt-10 bg-mare !text-white text-center">
          <h2 className="font-display text-2xl font-bold">Vuoi sostenere Creattività?</h2>
          <p className="mt-1 text-white/85">
            Il festival è gratuito per le famiglie: ogni contributo aiuta a comprare materiali,
            organizzare laboratori e tenere tutto aperto a tutti.
          </p>
          <Link href="/privacy" className="sr-only">Informativa privacy</Link>
          <a className="btn-primary mt-4" href="mailto:info@creattivita-miramare.it?subject=Diventare%20sponsor%20di%20Creattivit%C3%A0">
            Scrivici per diventare sponsor →
          </a>
        </div>
      </Reveal>
    </div>
  );
}
