import Link from "next/link";
import { db, workshops, announcements, sponsors } from "@/db";
import { asc, desc } from "drizzle-orm";
import WorkshopCard from "@/components/WorkshopCard";
import { CategoryArt, DoodleUnderline, FloatingShapes, HeroArt, WaveDivider } from "@/components/FestivalArt";
import Reveal from "@/components/Reveal";
import { AvatarGroup, NumberPopIn, OrganicShimmer, ShimmerText, TextReveal } from "@/components/interactions/MicroInteractions";
import MicroInteractionsDemo from "@/components/interactions/MicroInteractionsDemo";
import AudioPlayer from "@/components/AudioPlayer";
import SponsorLogo from "@/components/SponsorLogo";

export const dynamic = "force-dynamic";

const AREE = [
  { icon: "🎨", titolo: "Arte e Artigianato", testo: "Mosaico, antichi mestieri, creazione da zero con artigiani locali.", tinta: "bg-corallo/10 border-corallo/30" },
  { icon: "🌿", titolo: "Natura e Ambiente", testo: "Ecologia, esplorazione del territorio e attività nel verde.", tinta: "bg-foglia/10 border-foglia/30" },
  { icon: "🍝", titolo: "Cucina", testo: "Laboratori pratici “mani in pasta”: si impasta, si assaggia, si impara.", tinta: "bg-sole/20 border-sole/50" },
  { icon: "🎭", titolo: "Teatro e Narrazione", testo: "Espressione creativa, improvvisazione e lavoro di gruppo.", tinta: "bg-mare/10 border-mare/30" },
  { icon: "⚽", titolo: "Sport e Movimento", testo: "Giochi all'aperto, orienteering e attività motorie in parco.", tinta: "bg-turchese/10 border-turchese/40" },
];

const LUOGHI = [
  { nome: "Scuola Agostino Di Duccio", dove: "Viale Parigi", ruolo: "Base operativa e accoglienza", icon: "🏫" },
  { nome: "Parco Spina Verde", dove: "Miramare", ruolo: "Cuore dei laboratori pratici all'aperto", icon: "🌳" },
  { nome: "Parco del Mare", dove: "Lungomare", ruolo: "Eventi conclusivi e appuntamenti serali", icon: "🌊" },
];

export default async function Home() {
  let lista: (typeof workshops.$inferSelect)[] = [];
  let annunci: (typeof announcements.$inferSelect)[] = [];
  let sponsorLista: (typeof sponsors.$inferSelect)[] = [];
  try {
    lista = await db.select().from(workshops).orderBy(asc(workshops.dataOra));
  } catch {
    lista = [];
  }
  try {
    annunci = await db.select().from(announcements).orderBy(desc(announcements.createdAt)).limit(3);
  } catch {
    annunci = [];
  }
  try {
    sponsorLista = await db.select().from(sponsors).orderBy(asc(sponsors.ordine), asc(sponsors.nome));
  } catch {
    sponsorLista = [];
  }
  const speciali = lista.filter((w) => w.categoria === "Evento speciale");
  const anteprima = lista.filter((w) => w.categoria !== "Evento speciale").slice(0, 6);
  const postiTotali = lista.reduce((s, w) => s + w.postiTotali, 0);
  const organizzatori = [
    { name: "Ci.Vi.Vo. Creattività", role: "Volontari civici", initials: "CV", color: "bg-corallo" },
    { name: "Scuola Agostino Di Duccio", role: "Scuola secondaria di 1° grado", initials: "DD", color: "bg-mare" },
    { name: "Istituto Comprensivo", role: "Istituto comprensivo", initials: "IC", color: "bg-turchese" },
    { name: "Comune di Rimini", role: "Comune", initials: "RM", color: "bg-foglia" },
    { name: "Artigiani locali", role: "Artigiani e realtà locali", initials: "AL", color: "bg-sole" },
  ];

  return (
    <div className="overflow-x-clip">
      {/* HERO */}
      <section className="hero-mare relative overflow-hidden px-4 pt-10 pb-14 text-center sm:pt-12 sm:pb-16">
        <FloatingShapes variant="hero" />
        <div className="relative mx-auto max-w-6xl">
        <Reveal><HeroArt /></Reveal>
        <Reveal delay={1}>
          <p className="badge bg-white text-inchiostro text-xs shadow-md sm:text-sm">2–4 settembre 2027 · Miramare (Rimini) · Gratuito · 10–14 anni</p>
        </Reveal>
        <Reveal delay={2}>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] text-inchiostro sm:text-5xl md:text-7xl md:leading-[0.95]">
            Imparare <span className="text-danger">facendo</span>.<br />
            Creare <ShimmerText>insieme</ShimmerText>.
          </h1>
        </Reveal>
        <div className="mt-3 flex justify-center"><DoodleUnderline className="h-3 w-40 sm:w-56" /></div>
        <Reveal delay={3}>
          <p className="mx-auto mt-5 max-w-2xl text-base text-inchiostro/75 sm:text-lg">
            Creattività è il festival gratuito che ribalta la scuola tradizionale: tre giorni
            di laboratori pratici, creatività e aggregazione per ragazze e ragazzi dai 10 ai 14 anni
            e per tutta la famiglia, in un festival diffuso a Miramare.
          </p>
        </Reveal>
        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Link href="/workshops" className="btn-primary w-full text-base sm:w-auto sm:text-lg">Sfoglia i laboratori →</Link>
          <Link href="/register" className="btn-secondary w-full text-base sm:w-auto sm:text-lg">Iscriviti gratis</Link>
        </div>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-inchiostro/60">
          Organizzato dai volontari civici Ci.Vi.Vo. “Creattività”, dalla Scuola Agostino Di Duccio,
          dall'Istituto Comprensivo, dal Comune di Rimini e da artigiani e realtà locali.
        </p>
        </div>
      </section>
      <WaveDivider fill="#FFF8E7" className="bg-transparent -mt-1" />

      {/* STATISTICHE — 2. Number pop-in */}
      <section className="mx-auto max-w-6xl px-4 pt-8">
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { value: lista.length, label: "Laboratori ed eventi" },
            { value: postiTotali, label: "Posti gratuiti" },
            { value: 3, label: "Giorni di festival" },
          ].map((s) => (
            <div key={s.label} className="card !p-4 sm:!p-6">
              <p className="font-display text-3xl font-bold text-mare sm:text-5xl">
                <NumberPopIn value={s.value} />
              </p>
              <p className="mt-1 text-xs font-bold text-inchiostro/70 sm:text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AREE */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <TextReveal text="Le aree dei laboratori" className="font-display text-2xl font-bold sm:text-3xl" />
        <p className="text-inchiostro/70 mt-1">Cinque aree, un solo modo di imparare: con le mani, in gruppo, sul serio.</p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {AREE.map((a, i) => (
            <Reveal key={a.titolo} delay={(i % 3) as 0 | 1 | 2 | 3} className="h-full">
              <div className={`card card-colorata !p-5 border-2 ${a.tinta} h-full`}>
                <span className="animate-bob inline-block"><CategoryArt categoria={a.titolo} className="h-11 w-11" /></span>
                <p className="mt-1 text-3xl" aria-hidden>{a.icon}</p>
                <h3 className="mt-2 font-bold">{a.titolo}</h3>
                <p className="mt-1 text-sm text-inchiostro/70">{a.testo}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ANTEPRIMA LABORATORI */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
          <TextReveal text="In programma" className="font-display text-2xl font-bold sm:text-3xl" />
          <Link href="/workshops" className="font-bold text-mare underline">Vedi tutti →</Link>
        </div>
        {anteprima.length === 0 ? (
          <p className="card mt-6">I laboratori saranno pubblicati a breve. Intanto <Link href="/register" className="underline font-bold">iscriviti gratis</Link> per ricevere gli aggiornamenti.</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {anteprima.map((w, i) => (
              <Reveal key={w.id} delay={(i % 3) as 0 | 1 | 2 | 3} className="h-full">
                <WorkshopCard w={w} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* EVENTI SPECIALI */}
      <section id="eventi" className="relative mx-auto max-w-6xl overflow-hidden px-4 py-8">
        <FloatingShapes variant="soft" />
        <Reveal><h2 className="relative font-display text-2xl font-bold sm:text-3xl">🌟 Eventi speciali</h2></Reveal>
        <div className="relative mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {speciali.length === 0 ? (
            <>
              <Reveal className="h-full">
                <div className="card card-colorata bg-mare !text-white h-full">
                  <p className="text-3xl" aria-hidden>🎬</p>
                  <h3 className="mt-2 font-display text-xl font-bold sm:text-2xl">Cinema sotto le stelle</h3>
                  <p className="mt-1 text-white/80">Proiezione serale all'aperto del film «Solo cose belle» al Parco del Mare. Porta una coperta.</p>
                </div>
              </Reveal>
              <Reveal delay={1} className="h-full">
                <div className="card card-colorata bg-foglia !text-white h-full">
                  <p className="text-3xl" aria-hidden>🕊️</p>
                  <h3 className="mt-2 font-display text-xl font-bold sm:text-2xl">Flash Mob per la pace</h3>
                  <p className="mt-1 text-white/85">Camminata collettiva aperta a tutto il quartiere, dal Parco Spina Verde fino al Parco del Mare.</p>
                </div>
              </Reveal>
            </>
          ) : (
            speciali.map((w, i) => (
              <Reveal key={w.id} delay={(i % 2) as 0 | 1} className="h-full">
                <WorkshopCard w={w} />
              </Reveal>
            ))
          )}
        </div>
      </section>

      {/* BACHECA ANNUNCI */}
      {annunci.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
            <TextReveal text="Bacheca annunci" className="font-display text-2xl font-bold sm:text-3xl" />
            <Link href="/annunci" className="font-bold text-mare underline">Tutti gli annunci →</Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {annunci.map((a) => (
              <Reveal key={a.id} className="h-full">
                <article className="card card-colorata h-full">
                  <span className={`badge ${a.badge === "avviso" ? "bg-sole text-inchiostro" : a.badge === "ok" ? "bg-foglia text-white" : "bg-mare text-white"}`}>
                    {a.badge === "avviso" ? "⚠️ Avviso" : a.badge === "ok" ? "✅ Buona notizia" : "ℹ️ Info"}
                  </span>
                  <h3 className="mt-2 font-bold text-lg">{a.titolo}</h3>
                  <p className="mt-1 text-sm text-inchiostro/70 line-clamp-3">{a.testo}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* LUOGHI */}
      <section id="luoghi" className="mx-auto max-w-6xl px-4 py-8">
        <Reveal><h2 className="font-display text-2xl font-bold sm:text-3xl">Un festival diffuso a Miramare</h2></Reveal>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {LUOGHI.map((l, i) => (
            <Reveal key={l.nome} delay={(i % 3) as 0 | 1 | 2 | 3} className="h-full">
              <div className="card h-full">
                <p className="text-3xl" aria-hidden>{l.icon}</p>
                <h3 className="mt-2 font-bold text-lg">{l.nome}</h3>
                <p className="text-sm text-mare font-bold">{l.dove}</p>
                <p className="mt-1 text-sm text-inchiostro/70">{l.ruolo}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <OrganicShimmer className="card card-colorata mt-6 bg-mare text-center !text-white">
            <p className="font-display text-xl font-bold sm:text-2xl">Pronto/a a sporcarti le mani?</p>
            <p className="text-white/80 mt-1">La partecipazione è gratuita. Prenota i laboratori che ti piacciono: i posti sono limitati.</p>
            <Link href="/workshops" className="btn-primary mt-4 w-full sm:w-auto">Prenota gratis →</Link>
          </OrganicShimmer>
        </Reveal>
        <div className="mt-4 text-center">
          <Link href="/mappa" className="font-bold text-mare underline">Vedi la mappa interattiva con indicazioni e Metromare →</Link>
        </div>
      </section>

      {/* MUSICA DEL FESTIVAL */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <TextReveal text="La musica del festival" className="font-display text-2xl font-bold sm:text-3xl" />
        <p className="mt-1 text-inchiostro/70">Le tracce del festival, da ascoltare prima e durante i tre giorni.</p>
        <div className="mt-6">
          <AudioPlayer />
        </div>
      </section>

      {/* DIARIO, VALIGIA, BACKSTAGE */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <TextReveal text="Vivi il festival fino in fondo" className="font-display text-2xl font-bold sm:text-3xl" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Reveal className="h-full">
            <Link href="/diario" className="card card-colorata block h-full">
              <p className="text-3xl" aria-hidden>📖</p>
              <h3 className="mt-2 font-bold text-lg">Diario del festival</h3>
              <p className="mt-1 text-sm text-inchiostro/70">Segna le attività fatte, scrivi le tue note e portati a casa il ricordo: puoi anche esportarlo.</p>
            </Link>
          </Reveal>
          <Reveal delay={1} className="h-full">
            <Link href="/valigia" className="card card-colorata block h-full">
              <p className="text-3xl" aria-hidden>🎒</p>
              <h3 className="mt-2 font-bold text-lg">Valigia del partecipante</h3>
              <p className="mt-1 text-sm text-inchiostro/70">La checklist di cosa portare, diversa per ogni tema di laboratorio.</p>
            </Link>
          </Reveal>
          <Reveal delay={2} className="h-full">
            <Link href="/backstage" className="card card-colorata block h-full">
              <p className="text-3xl" aria-hidden>🔐</p>
              <h3 className="mt-2 font-bold text-lg">Backstage segreto</h3>
              <p className="mt-1 text-sm text-inchiostro/70">Un enigma in 5 passaggi: risolvilo e sblocca il dietro le quinte del festival.</p>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* SPONSOR */}
      {sponsorLista.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
            <TextReveal text="Chi sostiene il festival" className="font-display text-2xl font-bold sm:text-3xl" />
            <Link href="/sponsor" className="font-bold text-mare underline">Sponsor e patrocini →</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {sponsorLista.map((s) => (
              <Link key={s.id} href="/sponsor" className="block min-w-0 rounded-2xl shadow-sm transition hover:shadow-md">
                <SponsorLogo nome={s.nome} logoUrl={s.logoUrl} heightClass="h-20" />
                <span className="sr-only">{s.nome} ({s.tipo})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CHI ORGANIZZA — 8. Avatar group hover */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <TextReveal text="Chi organizza il festival" className="font-display text-2xl font-bold sm:text-3xl" />
        <p className="mt-1 text-inchiostro/70">Passa il mouse sugli avatar per scoprire chi c&apos;è dietro Creattività.</p>
        <div className="card mt-6">
          <AvatarGroup people={organizzatori} />
        </div>
      </section>

      {/* SEZIONE DIMOSTRATIVA — tutte le 20 micro-interazioni insieme */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <TextReveal text="Prova le micro-interazioni" className="font-display text-2xl font-bold sm:text-3xl" />
        <p className="mt-1 text-inchiostro/70">
          Le stesse animazioni vivono nelle pagine reali — prenotazioni, login, admin — ma qui puoi provarle tutte insieme.
        </p>
        <div className="mt-6">
          <MicroInteractionsDemo />
        </div>
      </section>
    </div>
  );
}
