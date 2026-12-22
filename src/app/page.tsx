import Link from "next/link";
import { db, workshops, announcements, sponsors } from "@/db";
import { asc, desc } from "drizzle-orm";
import Reveal from "@/components/Reveal";
import dynamicImport from "next/dynamic";
import { AuthButton } from "@/components/AuthDialog";
// Player sotto la piega: chunk separato, fuori dal bundle iniziale home.
const AudioPlayer = dynamicImport(() => import("@/components/AudioPlayer"));
import SponsorLogo from "@/components/SponsorLogo";
import PercorsoLuoghi from "@/components/PercorsoLuoghi";
import PrenotaButton from "@/components/PrenotaButton";
import { LOGO_FESTIVAL_DATA_URI } from "@/lib/logo-data";
import {
  ArrowRight,
  Backpack,
  BookOpen,
  ChefHat,
  Clapperboard,
  Drama,
  KeyRound,
  MapPin,
  Palette,
  Sprout,
  Trophy,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * Home redesign 19/12 — "il manifesto del festival appeso sul lungomare":
 * tipografia poster (Anton), mosaico FDC come sistema grafico (segmenti,
 * tessere quasi rette, tessera corallo ruotata = scuola ribaltata),
 * percorso scuola → parco → mare come spina dorsale.
 * Colori "di prima" (Manuel 19/12 sera, ricerca Fase A): regola 70/20/10 —
 * 70% fondi chiari (crema/sabbia/cielo chiaro/bianco), 20% mare/inchiostro
 * soprattutto testo, 10% accenti saturi in tessere/chip/CTA. Fondo scuro
 * pieno solo Cinema-notte e footer; struttura manifesto invariata.
 * Animazioni: PosterAnimations (GSAP), contenuto visibile senza JS.
 */

const AREE = [
  {
    titolo: "Arte e Artigianato",
    testo: "Mosaico, antichi mestieri, creazione da zero con artigiani locali: si esce con qualcosa fatto da te.",
    Icon: Palette,
    bordo: "border-t-danger", chip: "bg-danger text-white",
    span: "sm:col-span-3",
  },
  {
    titolo: "Natura e Ambiente",
    testo: "Ecologia, esplorazione del territorio e attività nel verde del Parco Spina Verde.",
    Icon: Sprout,
    bordo: "border-t-foglia-700", chip: "bg-foglia-700 text-white",
    span: "sm:col-span-3",
  },
  {
    titolo: "Cucina",
    testo: "Laboratori “mani in pasta”: si impasta, si assaggia, si impara.",
    Icon: ChefHat,
    bordo: "border-t-sole", chip: "bg-sole text-[#123240]",
    span: "sm:col-span-2",
  },
  {
    titolo: "Teatro e Narrazione",
    testo: "Espressione creativa, improvvisazione e lavoro di gruppo.",
    Icon: Drama,
    bordo: "border-t-mare", chip: "bg-mare text-white",
    span: "sm:col-span-2",
  },
  {
    titolo: "Sport e Movimento",
    testo: "Giochi all'aperto, orienteering e attività motorie in parco.",
    Icon: Trophy,
    bordo: "border-t-turchese-700", chip: "bg-turchese-700 text-white",
    span: "sm:col-span-2",
  },
];

function ora(iso: string): string {
  return new Date(iso).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}
function giornoBreve(iso: string): string {
  return new Date(iso).toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
}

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
  const postiTotali = lista.filter((w) => w.categoria !== "Evento speciale").reduce((s, w) => s + w.postiTotali, 0);
  const organizzatori = [
    { name: "Ci.Vi.Vo. Creattività", role: "Volontari civici", tile: "border-t-danger" },
    { name: "Scuola Agostino Di Duccio", role: "Scuola secondaria di 1° grado", tile: "border-t-mare" },
    { name: "Istituto Comprensivo", role: "Rete delle scuole del quartiere", tile: "border-t-turchese-700" },
    { name: "Comune di Rimini", role: "Comune", tile: "border-t-foglia-700" },
    { name: "Artigiani locali", role: "Artigiani e realtà locali", tile: "border-t-sole" },
  ];

  return (
    <div className="overflow-x-clip">
      {/* ============ HERO POSTER ============ */}
      <section className="px-4 pb-10 pt-8 sm:pt-12">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-block rounded-[3px] bg-corallo px-3 py-1.5 text-[15px] font-extrabold uppercase tracking-wide text-[#123240]">
              Festival gratuito · 10–14 anni e famiglie
            </p>
            <h1 className="poster mt-4 text-[56px] sm:text-7xl lg:text-[92px]">
              Imparare
              <br />
              <span className="text-danger">facendo.</span>
              <br />
              Creare insieme.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-inchiostro/80">
              Creattività ribalta la scuola tradizionale: tre giorni di laboratori pratici,
              creatività e aggregazione per ragazze e ragazzi dai 10 ai 14 anni e per tutta
              la famiglia, in un festival diffuso a Miramare.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/workshops" className="btn-primary w-full text-base sm:w-auto">
                Prenota gratis <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <AuthButton mode="register" className="btn-ghost w-full text-base sm:w-auto">
                Iscriviti gratis
              </AuthButton>
            </div>
            <p className="mt-5 max-w-xl text-[15px] font-bold text-inchiostro/70">
              Organizzato dai volontari civici Ci.Vi.Vo. “Creattività”, dalla Scuola Agostino
              Di Duccio, dall&apos;Istituto Comprensivo, dal Comune di Rimini e da artigiani e
              realtà locali.
            </p>
          </div>

          {/* Mosaico FDC: segmenti e tessere del logo come sistema grafico.
              La tessera corallo ruotata è la scuola ribaltata: arriva per
              ultima nell'animazione di apertura (PosterAnimations). */}
          <div className="grid grid-cols-4 gap-2.5 [&>*]:min-h-[76px] sm:[&>*]:min-h-[104px]" aria-hidden="true">
            <div data-mosaic-tile className="tile col-span-2 flex items-center justify-center bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO_FESTIVAL_DATA_URI} alt="" width={150} height={150} className="h-auto w-full max-w-[150px] object-contain" />
            </div>
            <div data-mosaic-tile className="tile bg-cielo" />
            <div data-mosaic-tile className="tile rounded-t-full bg-sole" />
            <div data-mosaic-tile className="tile bg-sabbia" />
            <div data-coral-tile className="tile rotate-[8deg] bg-corallo" />
            <div data-mosaic-tile className="tile col-span-2 bg-cielo" />
            <div data-mosaic-tile className="tile bg-white" />
            <div data-mosaic-tile className="tile col-span-2 flex items-center bg-mare px-4 py-3">
              <span className="poster text-2xl text-white sm:text-3xl">2–4 set 2027</span>
            </div>
            <div data-mosaic-tile className="tile bg-sole" />
          </div>
        </div>
      </section>

      {/* Banda dati chiara (sabbia): dati pratici subito, filetti mare */}
      <section className="border-y-2 border-mare/20 bg-sabbia text-inchiostro" aria-label="Date, luogo e ingresso">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-3 px-4 py-5 md:grid-cols-4">
          {[
            ["Quando", "2–4 settembre 2027"],
            ["Dove", "Miramare, Rimini"],
            ["Ingresso", "Gratuito"],
            ["Per chi", "10–14 anni e famiglie"],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-[13px] font-extrabold uppercase tracking-widest text-danger">{k}</p>
              <p className="poster mt-0.5 text-xl sm:text-2xl">{v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ MANIFESTO chiaro: respiro crema ============ */}
      <section className="bg-crema text-inchiostro">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <Reveal>
            <p className="poster text-4xl leading-[1.05] sm:text-6xl">
              La scuola si ribalta:
              <br />
              <span className="text-danger underline decoration-sole decoration-[6px] underline-offset-8">si impara con le mani,</span>
              <br />
              in gruppo, sul serio.
            </p>
          </Reveal>
          <Reveal>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-inchiostro/80">
              Niente lezioni frontali: artigiani, insegnanti e volontari guidano laboratori
              veri tra scuola, parco e mare. In molti laboratori si porta a casa qualcosa fatto con le proprie mani.
            </p>
          </Reveal>
          {lista.length > 0 && (
            <div className="mt-10 grid grid-cols-3 gap-4 border-t-2 border-inchiostro/15 pt-8">
              {[
                { value: lista.length, label: "Laboratori ed eventi" },
                { value: postiTotali, label: "Posti laboratorio gratuiti" },
                { value: 3, label: "Giorni di festival" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="poster text-4xl text-mare sm:text-6xl">{s.value}</p>
                  <p className="mt-1 text-[15px] font-bold text-inchiostro/70">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ AREE: tessere mosaico a colori pieni ============ */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <h2 className="poster text-5xl sm:text-6xl">Cosa si fa</h2>
          <p className="mt-2 max-w-2xl text-lg text-inchiostro/75">
            Cinque aree, un solo modo di imparare: con le mani, in gruppo, sul serio.
          </p>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-6">
          {AREE.map((a) => (
            <Reveal key={a.titolo} className={a.span}>
              <article className={`tile tile-hover h-full border-t-[6px] bg-surface-raised p-5 text-inchiostro sm:p-6 ${a.bordo}`}>
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-[4px] ${a.chip}`}>
                  <a.Icon className="h-7 w-7" aria-hidden />
                </span>
                <h3 className="poster mt-3 text-2xl sm:text-[28px]">{a.titolo}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-inchiostro/75">{a.testo}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ PROGRAMMA: indice-orario editoriale ============ */}
      <section className="bg-surface-raised">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Reveal>
              <h2 className="poster text-4xl sm:text-5xl">In programma</h2>
            </Reveal>
            <Link href="/workshops" className="inline-flex min-h-[44px] items-center gap-1 font-extrabold text-mare underline underline-offset-4">
              Tutti i laboratori <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
          {anteprima.length === 0 ? (
            <p className="card mt-8">
              I laboratori saranno pubblicati a breve. Intanto{" "}
              <Link href="/register" className="font-extrabold underline">iscriviti gratis</Link>{" "}
              per ricevere gli aggiornamenti.
            </p>
          ) : (
            <div className="mt-6">
              {anteprima.map((w) => (
                <article key={w.id} className="index-row grid grid-cols-[64px_1fr] items-center gap-x-4 gap-y-2 px-2 py-4 sm:grid-cols-[110px_1fr_auto] sm:px-3">
                  <div>
                    <p className="poster text-2xl text-mare sm:text-3xl">{ora(w.dataOra)}</p>
                    <p className="text-[13px] font-extrabold uppercase tracking-wide text-inchiostro/70">{giornoBreve(w.dataOra)}</p>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold leading-snug">{w.titolo}</h3>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-inchiostro/70">
                      <span className="font-bold">{w.categoria}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" aria-hidden /> {w.luogo}
                      </span>
                      <span className="font-bold">
                        {w.postiDisponibili > 0 ? `${w.postiDisponibili} posti liberi` : "Esaurito"}
                      </span>
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <PrenotaButton workshop={w} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ EVENTI SPECIALI: notte vs sole ============ */}
      <section id="eventi" className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <h2 className="poster text-5xl sm:text-7xl">I momenti speciali</h2>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
          {(speciali.length > 0
            ? speciali.slice(0, 2).map((w) => ({
                key: String(w.id),
                titolo: w.titolo,
                testo: w.descrizione,
                meta: `${giornoBreve(w.dataOra)} · ${ora(w.dataOra)} · ${w.luogo}`,
                workshop: w,
                notte: /cinema|stelle|notte/i.test(w.titolo),
              }))
            : [
                {
                  key: "cinema",
                  titolo: "Cinema sotto le stelle",
                  testo: "Proiezione serale all'aperto del film «Solo cose belle» al Parco del Mare. Porta una coperta.",
                  meta: "Parco del Mare · sera",
                  workshop: null,
                  notte: true,
                },
                {
                  key: "flash",
                  titolo: "Flash Mob per la pace",
                  testo: "Camminata collettiva aperta a tutto il quartiere, dal Parco Spina Verde fino al Parco del Mare.",
                  meta: "Parco Spina Verde → Parco del Mare",
                  workshop: null,
                  notte: false,
                },
              ]
          ).map((e) => (
            <Reveal key={e.key} className="h-full">
              <article
                className={`tile flex h-full flex-col p-6 sm:p-8 ${
                  e.notte ? "bg-[#08364A] text-white" : "border-t-[6px] border-t-sole bg-sabbia text-inchiostro"
                }`}
              >
                {e.notte ? (
                  <Clapperboard className="h-10 w-10 text-sole" aria-hidden />
                ) : (
                  <Users className="h-10 w-10" aria-hidden />
                )}
                <h3 className="poster mt-4 text-4xl sm:text-5xl">{e.titolo}</h3>
                <p className={`mt-3 text-[17px] leading-relaxed ${e.notte ? "text-white/85" : "text-inchiostro/85"}`}>
                  {e.testo}
                </p>
                <p className="mt-4 text-[15px] font-extrabold uppercase tracking-wide">{e.meta}</p>
                <div className="mt-auto pt-6">
                  {e.workshop ? (
                    <PrenotaButton
                      workshop={e.workshop}
                      label="Prenota gratis"
                      className={e.notte ? "btn-primary" : "btn-secondary"}
                    />
                  ) : (
                    <Link href="/workshops" className={e.notte ? "btn-primary" : "btn-secondary"}>
                      Vedi i laboratori
                    </Link>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ LUOGHI: percorso scuola → parco → mare ============ */}
      <section id="luoghi" className="bg-cielo/60">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <Reveal>
            <h2 className="poster text-5xl sm:text-6xl">Scuola, parco, mare</h2>
            <p className="mt-2 max-w-2xl text-lg text-inchiostro/75">
              Un festival diffuso a Miramare: si arriva con il Metromare e poi si cammina.
              Tempi a piedi approssimativi dalla fermata.
            </p>
          </Reveal>
          <div className="mt-10">
            <PercorsoLuoghi />
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="/mappa" className="btn-secondary">
              Mappa e indicazioni
            </Link>
            <p className="text-[15px] font-bold text-inchiostro/70">
              Partecipazione gratuita, posti limitati: prenota i laboratori che ti piacciono.
            </p>
          </div>
        </div>
      </section>

      {/* ============ ANNUNCI: indice ============ */}
      {annunci.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Reveal>
              <h2 className="poster text-4xl sm:text-5xl">Bacheca annunci</h2>
            </Reveal>
            <Link href="/annunci" className="inline-flex min-h-[44px] items-center gap-1 font-extrabold text-mare underline underline-offset-4">
              Tutti gli annunci <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
          <div className="mt-6">
            {annunci.map((a) => (
              <article key={a.id} className="index-row px-2 py-4 sm:px-3">
                <span
                  className={`badge ${
                    a.badge === "avviso"
                      ? "bg-sole text-[#123240]"
                      : a.badge === "ok"
                        ? "bg-foglia-700 text-white"
                        : "bg-mare text-white"
                  }`}
                >
                  {a.badge === "avviso" ? "Avviso" : a.badge === "ok" ? "Buona notizia" : "Info"}
                </span>
                <h3 className="mt-2 text-lg font-extrabold">{a.titolo}</h3>
                <p className="mt-1 line-clamp-2 text-[15px] text-inchiostro/70">{a.testo}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ============ MUSICA ============ */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <Reveal>
          <h2 className="poster text-3xl sm:text-4xl">La musica del festival</h2>
          <p className="mt-1 text-inchiostro/70">
            Da ascoltare prima e durante i tre giorni. Il pulsante Musica in alto la
            accende e la spegne su tutte le pagine, senza mai partire da sola.
          </p>
        </Reveal>
        <div className="mt-6">
          <AudioPlayer />
        </div>
      </section>

      {/* ============ DIARIO / VALIGIA / BACKSTAGE ============ */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <Reveal>
          <h2 className="poster text-4xl sm:text-5xl">Vivi il festival fino in fondo</h2>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              href: "/diario",
              titolo: "Diario del festival",
              testo: "Segna le attività fatte, scrivi le tue note e portati a casa il ricordo: puoi anche esportarlo.",
              Icon: BookOpen,
              tile: "bg-cielo text-inchiostro",
            },
            {
              href: "/valigia",
              titolo: "Valigia del partecipante",
              testo: "La checklist di cosa portare, diversa per ogni tema di laboratorio.",
              Icon: Backpack,
              tile: "bg-sabbia text-inchiostro",
            },
            {
              href: "/backstage",
              titolo: "Backstage segreto",
              testo: "Un enigma in 5 passaggi: risolvilo e sblocca il dietro le quinte del festival.",
              Icon: KeyRound,
              tile: "border-t-[6px] border-t-mare bg-surface-raised text-inchiostro",
            },
          ].map((c) => (
            <Reveal key={c.href} className="h-full">
              <Link href={c.href} className={`tile tile-hover block h-full p-6 ${c.tile}`}>
                <c.Icon className="h-9 w-9" aria-hidden />
                <h3 className="poster mt-3 text-2xl">{c.titolo}</h3>
                <p className="mt-2 text-[15px] leading-relaxed opacity-90">{c.testo}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ SPONSOR: mosaico loghi veri, nomi visibili ============ */}
      {sponsorLista.length > 0 && (
        <section className="bg-surface-raised">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <Reveal>
                <h2 className="poster text-4xl sm:text-5xl">Chi sostiene il festival</h2>
              </Reveal>
              <Link href="/sponsor" className="inline-flex min-h-[44px] items-center gap-1 font-extrabold text-mare underline underline-offset-4">
                Sponsor e patrocini <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {sponsorLista.map((s, i) => (
                <Link
                  key={s.id}
                  href="/sponsor"
                  className={`tile tile-hover block bg-white p-3 ${i % 5 === 0 ? "col-span-2 lg:col-span-2" : ""}`}
                >
                  <SponsorLogo nome={s.nome} logoUrl={s.logoUrl} heightClass={i % 5 === 0 ? "h-24" : "h-20"} />
                  <span className="mt-2 block text-[15px] font-extrabold leading-tight text-[#123240]">
                    {s.nome}
                  </span>
                  <span className="text-[13px] font-bold uppercase tracking-wide text-inchiostro/70">
                    {s.tipo === "patrocinio" ? "Patrocinio" : "Sponsor"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ ORGANIZZATORI: tessere colore ============ */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <h2 className="poster text-4xl sm:text-5xl">Chi organizza il festival</h2>
          <p className="mt-2 text-lg text-inchiostro/75">
            Le realtà che costruiscono Creattività, una tessera alla volta.
          </p>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {organizzatori.map((o, i) => (
            <Reveal key={o.name} className="h-full">
              <article className={`tile h-full border-t-[6px] bg-surface-raised p-5 text-inchiostro ${o.tile} ${i === 1 ? "rotate-[1.5deg]" : ""}`}>
                <h3 className="text-lg font-extrabold leading-snug">{o.name}</h3>
                <p className="mt-1 text-[15px] text-inchiostro/70">{o.role}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
