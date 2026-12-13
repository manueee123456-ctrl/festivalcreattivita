"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * 1. 3D tilt — la card si inclina seguendo il mouse (max 8°) e si
 * raddrizza quando il mouse esce. Su touch non fa nulla di invasivo.
 */
export function TiltCard({
  children,
  className = "",
  max = 8,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({ rotateX: 0, rotateY: 0 });

  function onMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setStyle({ rotateX: -py * max, rotateY: px * max });
  }

  return (
    <div style={{ perspective: "900px" }} className={className}>
      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={() => setStyle({ rotateX: 0, rotateY: 0 })}
        className="h-full will-change-transform"
        style={{
          transform: `rotateX(${style.rotateX}deg) rotateY(${style.rotateY}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 0.18s ease-out",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * 9. Card stack hover — tre mini-card impilate che si aprono a ventaglio
 * all'hover (e al tap su mobile, che alterna l'apertura).
 */
export function CardStack({
  cards,
  label,
}: {
  cards: { title: string; text: string; color: string; icon: string }[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full max-w-md">
      <p className="mb-1 text-center text-sm font-bold text-inchiostro/70">
        {label} — passa il mouse (o tocca) per aprire il mazzo
      </p>
      <div
        className={`mi-card-stack ${open ? "mi-stack-open" : ""} group relative mx-auto h-44 w-full max-w-sm cursor-pointer`}
        onClick={() => setOpen((o) => !o)}
        role="button"
        tabIndex={0}
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setOpen((o) => !o);
        }}
      >
        {cards.map((c, i) => (
          <article
            key={c.title}
            className="mi-stack-card absolute inset-x-8 top-3 flex h-36 flex-col justify-between rounded-3xl border border-inchiostro/10 bg-surface-raised p-4 shadow-lg"
            style={{ zIndex: i + 1 }}
          >
            <span className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-lg text-white ${c.color}`} aria-hidden>
              {c.icon}
            </span>
            <div>
              <h4 className="font-display font-bold leading-tight">{c.title}</h4>
              <p className="text-xs text-inchiostro/70">{c.text}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
