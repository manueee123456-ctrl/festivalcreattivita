/**
 * FestivalArt — illustrazioni e decorazioni SVG animate e riutilizzabili.
 * Palette mediterranea: mare profondo, turchese, sabbia, corallo, giallo
 * sole (unico accento caldo) e verde foglia sobrio.
 * al massimo 2-3 colori per illustrazione.
 * Solo decorazione (aria-hidden): non cambia testi, funzionalità o date.
 * Le animazioni sono leggere (CSS) e si fermano con prefers-reduced-motion
 * (vedi globals.css).
 */

type ArtProps = { className?: string };

export function LogoMark({ className = "h-9 w-9" }: ArtProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" role="presentation">
      <circle cx="24" cy="24" r="22" fill="#0B4F6C" />
      <circle cx="24" cy="20" r="10" fill="#FFC53D" />
      <path d="M10 32 Q17 27 24 32 T38 32" stroke="#14919B" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M12 38 Q19 34 24 38 T36 38" stroke="#BFE6E8" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function StarArt({ className = "h-6 w-6" }: ArtProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" role="presentation" fill="currentColor">
      <path d="M12 1.5l2.6 6.2 6.7.5-5.1 4.4 1.6 6.5L12 15.7 6.2 19.1l1.6-6.5L2.7 8.2l6.7-.5L12 1.5z" />
    </svg>
  );
}

export function SunArt({ className = "h-24 w-24" }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" role="presentation">
      <g className="animate-spin-slow" style={{ transformOrigin: "60px 60px" }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 60 + Math.cos(angle) * 42;
          const y1 = 60 + Math.sin(angle) * 42;
          const x2 = 60 + Math.cos(angle) * 54;
          const y2 = 60 + Math.sin(angle) * 54;
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FF6B4A" strokeWidth="5" strokeLinecap="round" />
          );
        })}
      </g>
      <circle cx="60" cy="60" r="32" fill="#FFC53D" />
      <circle cx="50" cy="55" r="4" fill="#123240" />
      <circle cx="70" cy="55" r="4" fill="#123240" />
      <path d="M48 68 Q60 78 72 68" stroke="#123240" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function PaintBrushArt({ className = "h-10 w-10" }: ArtProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" role="presentation">
      <path d="M14 50 L38 26" stroke="#0B4F6C" strokeWidth="9" strokeLinecap="round" />
      <path d="M38 26 L50 14 Q56 20 50 26 L44 32" fill="#FF6B4A" />
      <circle cx="14" cy="50" r="7" fill="#14919B" />
      <path d="M44 14 l6 6" stroke="#FFC53D" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function LeafArt({ className = "h-8 w-8" }: ArtProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" role="presentation">
      <path d="M40 8 C18 10 8 22 8 40 C26 40 38 30 40 8 Z" fill="#4A7C59" />
      <path d="M12 36 C20 28 28 20 36 12" stroke="#123240" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function MusicNoteArt({ className = "h-8 w-8" }: ArtProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" role="presentation">
      <path d="M30 6 v26 a8 8 0 1 1-5-7.4 V14 l14-3 v19 a8 8 0 1 1-5-7.4 V6 Z" fill="currentColor" />
    </svg>
  );
}

/** Forme fluttuanti (stelle, foglie, note, cerchi) da mettere in una sezione relative. */
export function FloatingShapes({ variant = "hero" }: { variant?: "hero" | "soft" }) {
  /* Meno animazioni infinite: erano 6 (hero) + 4 (soft) + sole che gira +
     HeroArt, ~11 contemporanee in home. Ora 4 hero / 3 soft: le altre
     forme restano statiche (decorazione pura, transform/opacity only). */
  const shapes =
    variant === "hero"
      ? [
          { el: <StarArt className="h-8 w-8 text-corallo" />, pos: "left-[4%] top-[12%]", anim: "animate-twinkle" },
          { el: <LeafArt className="h-10 w-10" />, pos: "left-[10%] bottom-[18%]", anim: "" },
          { el: <MusicNoteArt className="h-9 w-9 text-mare" />, pos: "right-[10%] bottom-[24%]", anim: "animate-float-slow delay-100" },
          { el: <PaintBrushArt className="h-11 w-11" />, pos: "right-[22%] top-[8%]", anim: "" },
        ]
      : [
          { el: <StarArt className="h-6 w-6 text-sole" />, pos: "left-[3%] top-[20%]", anim: "animate-twinkle" },
          { el: <LeafArt className="h-8 w-8" />, pos: "right-[4%] top-[30%]", anim: "" },
          { el: <MusicNoteArt className="h-7 w-7 text-turchese" />, pos: "right-[12%] bottom-[12%]", anim: "animate-bob delay-200" },
        ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {shapes.map((s, i) => (
        <span key={i} className={`absolute ${s.pos} ${s.anim}`}>
          {s.el}
        </span>
      ))}
    </div>
  );
}

/** Onda SVG colorata da usare come divisore tra sezioni. */
export function WaveDivider({ fill = "#ffffff", className = "" }: { fill?: string; className?: string }) {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={`block h-10 w-full md:h-16 ${className}`} aria-hidden="true" role="presentation">
      <path
        d="M0,40 C240,90 480,0 720,40 C960,80 1200,10 1440,50 L1440,90 L0,90 Z"
        fill={fill}
      />
      <path
        d="M0,60 C240,95 480,25 720,60 C960,90 1200,35 1440,65"
        fill="none"
        stroke="#FFC53D"
        strokeWidth="4"
        strokeDasharray="12 12"
        className="animate-dash"
        opacity="0.7"
      />
    </svg>
  );
}

/** Sottolineatura scarabocchiata animata per i titoli. */
export function DoodleUnderline({ className = "h-3 w-40" }: ArtProps) {
  return (
    <svg viewBox="0 0 160 12" className={className} aria-hidden="true" role="presentation" fill="none">
      <path d="M2 8 Q20 2 40 8 T80 8 T120 8 T158 8" stroke="#FF6B4A" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 11 Q40 5 70 10" stroke="#14919B" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/** Piccola illustrazione SVG per categoria di laboratorio. */
export function CategoryArt({ categoria, className = "h-10 w-10" }: { categoria: string; className?: string }) {
  if (categoria.includes("Natura")) return <LeafArt className={className} />;
  if (categoria.includes("Teatro")) return <MusicNoteArt className={`${className} text-mare`} />;
  if (categoria.includes("Cucina"))
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true" role="presentation">
        <circle cx="24" cy="24" r="20" fill="#FFC53D" />
        <path d="M14 30 Q24 18 34 30" stroke="#FF6B4A" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="18" cy="20" r="2.5" fill="#123240" />
        <circle cx="30" cy="20" r="2.5" fill="#123240" />
      </svg>
    );
  if (categoria.includes("Sport"))
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true" role="presentation">
        <circle cx="24" cy="24" r="20" fill="#14919B" />
        <path d="M24 6 L24 42 M6 24 L42 24 M12 12 L36 36 M36 12 L12 36" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (categoria.includes("Evento"))
    return <StarArt className={`${className} text-corallo`} />;
  return <PaintBrushArt className={className} />;
}

/** Sole + pennello + stelle per l'hero. */
export function HeroArt() {
  return (
    <div className="pointer-events-none relative mx-auto flex h-28 w-full max-w-full items-center justify-center sm:h-32" aria-hidden="true">
      <SunArt className="animate-bob h-24 w-24 sm:h-28 sm:w-28" />
      <span className="animate-wiggle absolute left-[calc(50%-110px)] top-2 hidden sm:block">
        <PaintBrushArt className="h-12 w-12" />
      </span>
      <span className="animate-float absolute right-[calc(50%-120px)] top-4 hidden sm:block">
        <MusicNoteArt className="h-10 w-10 text-mare" />
      </span>
      <span className="animate-twinkle absolute left-[calc(50%-70px)] bottom-0">
        <StarArt className="h-6 w-6 text-corallo" />
      </span>
      <span className="absolute right-[calc(50%-70px)] bottom-2">
        <StarArt className="h-5 w-5 text-turchese" />
      </span>
    </div>
  );
}
