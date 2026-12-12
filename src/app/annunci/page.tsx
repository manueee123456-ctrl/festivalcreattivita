import type { Metadata } from "next";
import { db, announcements } from "@/db";
import { desc } from "drizzle-orm";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bacheca annunci — Creattività, Miramare (Rimini)",
  description: "Avvisi e annunci del festival Creattività: informazioni, avvisi e buone notizie per i partecipanti.",
};

const BADGE_STYLE: Record<string, string> = {
  info: "bg-mare text-white",
  avviso: "bg-sole text-inchiostro",
  ok: "bg-foglia text-white",
};

const BADGE_LABEL: Record<string, string> = {
  info: "ℹ️ Info",
  avviso: "⚠️ Avviso",
  ok: "✅ Buona notizia",
};

export default async function AnnunciPage() {
  let lista: (typeof announcements.$inferSelect)[] = [];
  try {
    lista = await db.select().from(announcements).orderBy(desc(announcements.createdAt)).limit(20);
  } catch {
    lista = [];
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Reveal>
        <h1 className="font-display text-4xl font-bold">📢 Bacheca annunci</h1>
        <p className="mt-2 text-inchiostro/70">
          Avvisi, informazioni e buone notizie dal festival: controlla qui prima di partire.
        </p>
      </Reveal>
      {lista.length === 0 ? (
        <p className="card mt-8">Ancora nessun annuncio: torna a trovarci, gli aggiornamenti arrivano qui.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {lista.map((a) => (
            <Reveal key={a.id}>
              <article className="card">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`badge ${BADGE_STYLE[a.badge] ?? BADGE_STYLE.info}`}>{BADGE_LABEL[a.badge] ?? a.badge}</span>
                  <span className="text-xs text-inchiostro/60">
                    {new Date(a.createdAt).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-bold">{a.titolo}</h2>
                <p className="mt-1 whitespace-pre-wrap text-inchiostro/80">{a.testo}</p>
                {a.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.imageUrl} alt={a.titolo} className="mt-3 max-h-72 w-full rounded-3xl object-cover" />
                )}
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
