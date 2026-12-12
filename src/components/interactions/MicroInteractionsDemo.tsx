"use client";

import { useState } from "react";
import { StarArt, SunArt } from "@/components/FestivalArt";
import { TiltCard, CardStack } from "./Tilt";
import { useToast } from "./Toast";
import {
  AnimatedCheckbox,
  AvatarGroup,
  BookButton,
  ClearableInput,
  ConfettiBurst,
  DropdownMorph,
  GooeyPlus,
  IconSwap,
  LearnMore,
  LikeButton,
  NumberPopIn,
  OrganicShimmer,
  ShimmerText,
  SkeletonCard,
  SuccessCheck,
  TextReveal,
} from "./MicroInteractions";

/**
 * Sezione dimostrativa della home: tutte le 20 micro-interazioni
 * in un unico posto, ciascuna con la sua etichetta, così si possono
 * provare senza girare il sito. Le stesse interazioni sono integrate
 * anche nelle pagine reali (laboratori, login, admin…).
 */
const ORGANIZZATORI = [
  { name: "Ci.Vi.Vo. Creattività", role: "Volontari civici", initials: "CV", color: "bg-corallo" },
  { name: "Scuola Agostino Di Duccio", role: "Scuola secondaria di 1° grado", initials: "DD", color: "bg-mare" },
  { name: "Istituto Comprensivo", role: "Istituto comprensivo", initials: "IC", color: "bg-turchese" },
  { name: "Comune di Rimini", role: "Comune", initials: "RM", color: "bg-foglia" },
  { name: "Artigiani locali", role: "Artigiani e realtà locali", initials: "AL", color: "bg-sole" },
];

function DemoCard({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="card !p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-mare">
        {n}. {title}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export default function MicroInteractionsDemo() {
  const toast = useToast();
  const [shakeKey, setShakeKey] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [search, setSearch] = useState("mosaico");
  const [consenso, setConsenso] = useState(false);
  const [categoriaDemo, setCategoriaDemo] = useState("");

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <DemoCard n={1} title="3D tilt">
        <TiltCard>
          <div className="rounded-2xl bg-mare p-4 text-center font-bold text-white">Muovi il mouse qui sopra ↗</div>
        </TiltCard>
      </DemoCard>

      <DemoCard n={2} title="Number pop-in">
        <p className="font-display text-4xl font-bold">
          <NumberPopIn value={128} /> <span className="text-base font-bold text-inchiostro/60">posti già prenotati</span>
        </p>
      </DemoCard>

      <DemoCard n={3} title="Text state swaps">
        <BookButton onBook={async () => { await new Promise((r) => setTimeout(r, 700)); return true; }} idleLabel="Prenota (demo)" />
      </DemoCard>

      <DemoCard n={4} title="Confetti burst">
        <span className="relative block">
          <ConfettiBurst burstKey={burstKey} />
          <button type="button" className="btn-primary w-full" onClick={() => setBurstKey((k) => k + 1)}>
            Scoppia i coriandoli 🎉
          </button>
        </span>
      </DemoCard>

      <DemoCard n={5} title="Gooey plus reveal">
        <GooeyPlus
          actions={[
            { label: "Mosaico", icon: "🎨", onClick: () => toast.ok("Hai scelto Mosaico (demo)") },
            { label: "Cucina", icon: "🍝", onClick: () => toast.ok("Hai scelto Cucina (demo)") },
          ]}
        />
      </DemoCard>

      <DemoCard n={6} title="Icon swap">
        <span className="flex items-center gap-3">
          <IconSwap label="Cambia icona" off={<SunArt className="h-6 w-6" />} on={<StarArt className="h-6 w-6 text-sole" />} />
          <span className="text-sm font-bold">Tocca per cambiare icona</span>
        </span>
      </DemoCard>

      <DemoCard n={7} title="Success check">
        <SuccessCheck size={52} label="Prenotazione confermata!" />
      </DemoCard>

      <DemoCard n={8} title="Avatar group hover">
        <AvatarGroup people={ORGANIZZATORI} />
      </DemoCard>

      <DemoCard n={9} title="Card stack hover">
        <CardStack
          label="Tre laboratori in un mazzo"
          cards={[
            { title: "Mosaico", text: "Arte e Artigianato · Gio 2", color: "bg-corallo", icon: "🎨" },
            { title: "Mani in pasta", text: "Cucina · Ven 3", color: "bg-sole", icon: "🍝" },
            { title: "Teatro", text: "Narrazione · Sab 4", color: "bg-mare", icon: "🎭" },
          ]}
        />
      </DemoCard>

      <DemoCard n={10} title="Error state shake">
        <div key={shakeKey} className={shakeKey > 0 ? "mi-shake rounded-2xl border-2 border-danger bg-danger/10 p-3 font-bold text-danger" : "rounded-2xl border-2 border-inchiostro/10 p-3 text-sm text-inchiostro/70"}>
          {shakeKey > 0 ? "Errore: controlla i campi del form!" : "Qui apparirebbe un errore di form."}
        </div>
        <button type="button" className="btn-ghost mt-3" onClick={() => setShakeKey((k) => k + 1)}>
          Simula un errore
        </button>
      </DemoCard>

      <DemoCard n={11} title="Input clear with dissolve">
        <ClearableInput label="Cerca (demo)" placeholder="Scrivi e poi premi la X…" value={search} onChange={setSearch} />
      </DemoCard>

      <DemoCard n={12} title="Skeleton loader and reveal">
        {showSkeleton ? (
          <SkeletonCard />
        ) : (
          <div className="card !p-4">
            <p className="font-bold">Ecco il contenuto!</p>
            <p className="text-sm text-inchiostro/70">Lo scheletro è sparito e la card è apparsa.</p>
          </div>
        )}
        <button type="button" className="btn-ghost mt-3" onClick={() => setShowSkeleton((s) => !s)}>
          {showSkeleton ? "Rivela il contenuto" : "Mostra di nuovo lo scheletro"}
        </button>
      </DemoCard>

      <DemoCard n={13} title="Text reveal">
        <TextReveal text="Imparare facendo, insieme." as="p" className="font-display text-xl font-bold" />
      </DemoCard>

      <DemoCard n={14} title="Shimmer text">
        <p className="font-display text-2xl font-bold">
          <ShimmerText>Creattività 2027</ShimmerText>
        </p>
      </DemoCard>

      <DemoCard n={15} title="Organic shimmer">
        <OrganicShimmer className="rounded-2xl bg-mare p-4 text-center font-bold text-white">
          Brillio organico sulla card
        </OrganicShimmer>
      </DemoCard>

      <DemoCard n={16} title="Dropdown menu morph">
        <DropdownMorph
          label="Categoria (demo)"
          placeholder="Scegli una categoria"
          value={categoriaDemo}
          onChange={setCategoriaDemo}
          options={[
            { value: "Arte e Artigianato", label: "Arte e Artigianato" },
            { value: "Cucina", label: "Cucina" },
            { value: "Sport e Movimento", label: "Sport e Movimento" },
          ]}
        />
      </DemoCard>

      <DemoCard n={17} title="Toast open/close">
        <span className="flex gap-2">
          <button type="button" className="btn-primary !px-3" onClick={() => toast.ok("Tutto fatto! (demo)")}>
            Toast OK
          </button>
          <button type="button" className="btn-ghost !px-3 !text-danger" onClick={() => toast.err("Qualcosa è andato storto (demo)")}>
            Toast errore
          </button>
        </span>
      </DemoCard>

      <DemoCard n={18} title="Like button">
        <LikeButton id="demo" initialCount={12} />
      </DemoCard>

      <DemoCard n={19} title="Learn more hover">
        <LearnMore
          short="Scopri di più"
          more="Il festival è gratuito, dura tre giorni e si svolge a Miramare: laboratori pratici, arte, natura, cucina, teatro e sport per ragazze e ragazzi dai 10 ai 14 anni."
        />
      </DemoCard>

      <DemoCard n={20} title="Checkbox check">
        <AnimatedCheckbox
          checked={consenso}
          onChange={setConsenso}
          label="Ho letto l'informativa privacy e acconsento al trattamento dei dati (demo)."
        />
      </DemoCard>
    </div>
  );
}
