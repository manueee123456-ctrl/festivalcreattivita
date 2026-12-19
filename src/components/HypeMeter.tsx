"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/interactions/Toast";
import { Heart, Sparkles } from "lucide-react";

/**
 * Hype meter: "mi piace" / "sono entusiasta" per attività.
 * Un voto per utente (toggle: stesso livello = toglie il voto).
 * Solo utenti autenticati possono votare.
 */
export default function HypeMeter({ workshopId }: { workshopId: number }) {
  const toast = useToast();
  const [counts, setCounts] = useState({ mi_piace: 0, entusiasta: 0, totale: 0 });
  const [mine, setMine] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/workshops/${workshopId}/hype`);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setCounts({
        mi_piace: data.mi_piace ?? 0,
        entusiasta: data.entusiasta ?? 0,
        totale: data.totale ?? 0,
      });
      setMine(data.mine ?? null);
    }
  }, [workshopId]);

  useEffect(() => {
    load();
  }, [load]);

  async function vote(level: "mi_piace" | "entusiasta") {
    if (busy) return;
    setBusy(true);
    const res = await fetch(`/api/workshops/${workshopId}/hype`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ level }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.status === 401) {
      toast.err("Per votare devi accedere.");
      return;
    }
    if (!res.ok) {
      toast.err(data.error ?? "Voto non registrato.");
      return;
    }
    setMine(data.mine ?? null);
    await load();
  }

  const btn = (level: "mi_piace" | "entusiasta", label: string, icon: React.ReactNode, count: number) => (
    <button
      key={level}
      type="button"
      disabled={busy}
      onClick={() => vote(level)}
      aria-pressed={mine === level}
      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border-2 px-3 py-1.5 text-sm font-bold transition-colors duration-150 ${
        mine === level
          ? "border-danger bg-danger text-white"
          : "border-inchiostro/20 bg-surface-raised hover:border-corallo/70"
      }`}
    >
      <span aria-hidden>{icon}</span> {label} · {count}
    </button>
  );

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={`Entusiasmo per questo laboratorio: ${counts.totale} voti`}>
      {btn("mi_piace", "Mi piace", <Heart className="h-4 w-4" aria-hidden />, counts.mi_piace)}
      {btn("entusiasta", "Sono entusiasta", <Sparkles className="h-4 w-4" aria-hidden />, counts.entusiasta)}
    </div>
  );
}
