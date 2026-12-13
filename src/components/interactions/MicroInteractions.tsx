"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* 2. Number pop-in — il numero sale contando e "spunta" con un pop   */
/* ------------------------------------------------------------------ */
export function NumberPopIn({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      setN(value);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!shown) return;
    const start = performance.now();
    const dur = 900;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, value]);

  return (
    <span ref={ref} className={className}>
      <span key={n} className="mi-pop-in inline-block">
        {n}
        {suffix}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Confetti burst — coriandoli mediterranei allo scoppio           */
/* ------------------------------------------------------------------ */
const CONFETTI_COLORS = ["#FF6B4A", "#FFC53D", "#14919B", "#0B4F6C", "#4A7C59"];

export function ConfettiBurst({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null;
  return (
    <span key={burstKey} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      {Array.from({ length: 26 }).map((_, i) => {
        const left = 8 + ((i * 37) % 84);
        const delay = (i % 7) * 0.05;
        const size = 6 + (i % 3) * 3;
        const round = i % 4 === 0;
        return (
          <span
            key={i}
            className="mi-confetti-piece"
            style={{
              left: `${left}%`,
              width: size,
              height: round ? size : size * 0.6,
              borderRadius: round ? "50%" : "2px",
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Success check — cerchio + spunta che si disegnano               */
/* ------------------------------------------------------------------ */
export function SuccessCheck({ size = 56, label }: { size?: number; label?: string }) {
  return (
    <span className="inline-flex flex-col items-center gap-2" role={label ? "status" : undefined}>
      <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="26" fill="none" stroke="#4A7C59" strokeWidth="4" className="mi-check-circle" />
        <path d="M17 29 L25 37 L40 21" fill="none" stroke="#4A7C59" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="mi-check-mark" />
      </svg>
      {label && <span className="text-sm font-bold text-foglia">{label}</span>}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Text state swaps + 4 + 7 — pulsante Prenota → … → Prenotato  */
/* ------------------------------------------------------------------ */
export function BookButton({
  onBook,
  disabled,
  idleLabel = "Prenota questo laboratorio",
  disabledLabel = "Posti esauriti",
  className = "",
}: {
  /** Ritorna true se la prenotazione è andata a buon fine. */
  onBook: () => Promise<boolean>;
  disabled?: boolean;
  idleLabel?: string;
  disabledLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [burstKey, setBurstKey] = useState(0);

  async function click() {
    if (state !== "idle" || disabled) return;
    setState("loading");
    const ok = await onBook();
    if (ok) {
      setState("done");
      setBurstKey((k) => k + 1);
    } else {
      setState("idle");
    }
  }

  return (
    <span className={`relative block ${className}`}>
      <ConfettiBurst burstKey={burstKey} />
      <button
        type="button"
        className={`btn-secondary w-full ${state === "done" ? "!bg-foglia" : ""}`}
        disabled={disabled || state !== "idle"}
        onClick={click}
        aria-live="polite"
      >
        {state === "loading" ? (
          <>Prenotazione…</>
        ) : state === "done" ? (
          <>
            <svg width="20" height="20" viewBox="0 0 56 56" aria-hidden="true" className="shrink-0">
              <circle cx="28" cy="28" r="26" fill="none" stroke="#fff" strokeWidth="5" className="mi-check-circle" />
              <path d="M17 29 L25 37 L40 21" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="mi-check-mark" />
            </svg>
            Prenotato           </>
        ) : (
          disabled ? disabledLabel : idleLabel
        )}
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Gooey plus reveal — il + ruota e rivela azioni a bolla         */
/* ------------------------------------------------------------------ */
export function GooeyPlus({
  actions,
  label = "Azioni rapide",
}: {
  actions: { label: string; onClick: () => void; icon?: string }[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-flex items-start gap-2" style={{ filter: "url(#mi-gooey)" }}>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="mi-gooey">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={label}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-danger text-2xl font-bold text-white shadow-lg transition-transform duration-300 hover:scale-110"
        style={{ transform: open ? "rotate(45deg)" : "rotate(0deg)" }}
      >
        +
      </button>
      {open && (
        <span className="flex flex-wrap items-center gap-2">
          {actions.map((a, i) => (
            <button
              key={a.label}
              type="button"
              onClick={() => {
                a.onClick();
                setOpen(false);
              }}
              className="mi-gooey-item btn-ghost !min-h-[44px] !rounded-full !bg-surface-raised shadow-md"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              {a.icon ? <span aria-hidden>{a.icon} </span> : null}
              {a.label}
            </button>
          ))}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Icon swap — l'icona cambia con morph al click/hover             */
/* ------------------------------------------------------------------ */
export function IconSwap({
  on,
  off,
  label,
  initial = false,
}: {
  on: ReactNode;
  off: ReactNode;
  label: string;
  initial?: boolean;
}) {
  const [active, setActive] = useState(initial);
  return (
    <button
      type="button"
      onClick={() => setActive((a) => !a)}
      aria-pressed={active}
      aria-label={label}
      className="group flex h-11 w-11 items-center justify-center rounded-full bg-surface-raised shadow-md transition hover:scale-110"
    >
      <span
        key={active ? "on" : "off"}
        className="mi-pop-in inline-flex items-center justify-center"
      >
        {active ? on : off}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Avatar group hover — organizzatori che si allargano             */
/* ------------------------------------------------------------------ */
export type AvatarPerson = { name: string; role: string; initials: string; color: string };

export function AvatarGroup({ people }: { people: AvatarPerson[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <div>
      <div className="flex items-center" onMouseLeave={() => setHovered(null)}>
        {people.map((p, i) => (
          <span
            key={p.name}
            onMouseEnter={() => setHovered(i)}
            className={`flex h-12 w-12 cursor-default items-center justify-center rounded-full border-[3px] border-surface-raised font-display text-sm font-bold shadow-md transition-transform duration-200 ${p.color} ${
              hovered === i ? "z-20 scale-125" : "z-10"
            }`}
            style={{ marginLeft: i === 0 ? 0 : hovered === i || hovered === i - 1 ? 2 : -10 }}
            title={`${p.name} — ${p.role}`}
          >
            {p.initials}
          </span>
        ))}
        <span className="ml-3 text-sm font-bold text-inchiostro/70">
          {people.length} realtà organizzano il festival
        </span>
      </div>
      {/* Nomi sempre visibili: su touch l'hover non esiste. */}
      <ul className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        {people.map((p) => (
          <li key={p.name} className="flex items-center gap-2">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold ${p.color}`} aria-hidden>
              {p.initials}
            </span>
            <span><strong>{p.name}</strong> — {p.role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 11. Input clear with dissolve — la X dissolve il testo             */
/* ------------------------------------------------------------------ */
export function ClearableInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label: string;
}) {
  const [dissolving, setDissolving] = useState(false);

  function clear() {
    if (!value) return;
    setDissolving(true);
    window.setTimeout(() => {
      onChange("");
      setDissolving(false);
    }, 210);
  }

  return (
    <span className="relative block">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={`input pr-11 ${dissolving ? "mi-dissolving" : ""}`}
      />
      {value && (
        <button
          type="button"
          onClick={clear}
          aria-label="Cancella ricerca"
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-inchiostro/70 transition hover:bg-inchiostro/10 hover:text-inchiostro"
        >
                  </button>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 12. Skeleton loader and reveal — scheletri che poi rivelano       */
/* ------------------------------------------------------------------ */
export function SkeletonCard() {
  return (
    <div className="card !p-0 overflow-hidden" aria-hidden="true">
      <div className="mi-skeleton h-2.5 w-full" />
      <div className="space-y-3 p-5">
        <div className="mi-skeleton h-5 w-2/3 rounded-full" />
        <div className="mi-skeleton h-4 w-full rounded-full" />
        <div className="mi-skeleton h-4 w-5/6 rounded-full" />
        <div className="mi-skeleton h-10 w-full rounded-full" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Caricamento laboratori">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 13. Text reveal — le parole salgono una dopo l'altra allo scroll   */
/* ------------------------------------------------------------------ */
export function TextReveal({
  text,
  className = "",
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const words = text.split(" ");
  return (
    <Tag
      ref={ref as never}
      className={className}
    >
      {words.map((w, i) => (
        <span key={i} className="inline-block">
          <span
            className={`mi-word ${visible ? "is-visible" : ""}`}
            style={{ transitionDelay: `${i * 0.07}s` }}
          >
            {w}
          </span>
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* 14. Shimmer text — brillio mare → turchese sul titolo             */
/* ------------------------------------------------------------------ */
export function ShimmerText({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`mi-shimmer-text ${className}`}>{children}</span>;
}

/* ------------------------------------------------------------------ */
/* 15. Organic shimmer — brillio organico su una superficie           */
/* ------------------------------------------------------------------ */
export function OrganicShimmer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mi-organic-shimmer ${className}`}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* 16. Dropdown menu morph — il menu si trasforma aprendosi           */
/* ------------------------------------------------------------------ */
export function DropdownMorph({
  options,
  value,
  onChange,
  label,
  placeholder = "Seleziona…",
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open ]);

  return (
    <div ref={ref} className="relative">
      <span className="label">{label}</span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`input flex items-center justify-between text-left transition-[border-color,box-shadow] duration-200 ${
          open ? "!rounded-[1.6rem] !border-turchese shadow-lg" : "!rounded-full"
        }`}
      >
        <span className={selected ? "font-bold" : "text-inchiostro/70"}>{selected?.label ?? placeholder}</span>
        <span aria-hidden className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
          ⌄
        </span>
      </button>
      {open && (
        <ul
          role="listbox"
          className="mi-pop-in absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-3xl border-2 border-turchese/40 bg-surface-raised p-1.5 shadow-xl"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={value === ""}
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className={`w-full rounded-2xl px-3 py-2.5 text-left text-sm font-bold transition hover:bg-cielo/60 ${value === "" ? "bg-cielo/60" : ""}`}
            >
              {placeholder}
            </button>
          </li>
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={value === o.value}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={`w-full rounded-2xl px-3 py-2.5 text-left text-sm font-bold transition hover:bg-cielo/60 ${value === o.value ? "bg-cielo/60" : ""}`}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 18. Like button — cuore che scoppia, conteggio persistente         */
/* ------------------------------------------------------------------ */
export function LikeButton({ id, initialCount = 0 }: { id: string; initialCount?: number }) {
  const key = `creattivita-like-${id}`;
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [popKey, setPopKey] = useState(0);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(key) === "1") {
        setLiked(true);
        setCount((c) => c + 1);
      }
    } catch {
      /* storage non disponibile: il like resta solo in memoria */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggle() {
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    setPopKey((k) => k + 1);
    try {
      if (next) window.localStorage.setItem(key, "1");
      else window.localStorage.removeItem(key);
    } catch {
      /* ignora */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Non mi piace più" : "Mi piace"}
      className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition ${
        liked ? "border-danger bg-danger/10 text-danger" : "border-inchiostro/10 bg-surface-raised text-inchiostro/70 hover:border-corallo/50"
      }`}
    >
      <span key={popKey} className={popKey > 0 ? "mi-like-pop inline-block" : "inline-block"} aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? "#FF6B4A" : "none"} stroke={liked ? "#FF6B4A" : "currentColor"} strokeWidth="2">
          <path d="M12 21s-7.5-4.7-9.8-9.2C.6 8.6 2.6 5 6 5c2 0 3.2 1.1 4 2.2l2 2.2 2-2.2C14.8 6.1 16 5 18 5c3.4 0 5.4 3.6 3.8 6.8C19.5 16.3 12 21 12 21z" />
        </svg>
      </span>
      <span key={`n-${count}`} className={popKey > 0 ? "mi-pop-in inline-block" : "inline-block"}>
        {count}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* 19. Learn more hover — il link si espande e la freccia scivola    */
/* ------------------------------------------------------------------ */
export function LearnMore({
  short,
  more,
}: {
  short: string;
  more: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className="block">
      <span className={`block overflow-hidden transition-[border-color,box-shadow] duration-200 ${open ? "max-h-64" : "max-h-0"}`}>
        <span className="block pt-1 text-sm leading-relaxed text-inchiostro/75">{more}</span>
      </span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mi-learn-more group mt-1 inline-flex flex-col font-bold text-mare"
      >
        <span className="inline-flex items-center gap-1 text-sm">
          {open ? "Mostra meno" : short}
          <span className="mi-learn-arrow" aria-hidden>
            {open ? "↑" : "→"}
          </span>
        </span>
        <span className="mi-learn-line block h-0.5 w-8 bg-turchese" aria-hidden />
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 20. Checkbox check — spunta animata che si disegna                 */
/* ------------------------------------------------------------------ */
export function AnimatedCheckbox({
  checked,
  onChange,
  label,
  required,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  required?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-required={required}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition ${
          checked ? "border-foglia bg-foglia" : "border-inchiostro/30 bg-surface-raised hover:border-foglia"
        }`}
      >
        {checked && (
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="mi-check-mark" style={{ animationDelay: "0s" }} />
          </svg>
        )}
      </button>
      <span className="text-sm leading-snug text-inchiostro/80">{label}</span>
      {/* Input nascosto solo per i form nativi: niente required qui
          (la validazione è nel submit), altrimenti il browser blocca
          il form su un campo invisibile. */}
      <input type="checkbox" checked={checked} onChange={() => onChange(!checked)} className="sr-only" tabIndex={-1} aria-hidden="true" />
    </label>
  );
}
