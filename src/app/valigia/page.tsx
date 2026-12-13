"use client";

import { useEffect, useState } from "react";
import { VALIGIA_GENERALE, VALIGIA_PER_TEMA, VALIGIA_TEMI } from "@/lib/valigia";

/**
 * Valigia del partecipante: checklist di cosa portare, diversa per tema.
 * Le spunte sono salvate in localStorage (sul dispositivo).
 */
const STORAGE_KEY = "creattivita_valigia_v1";

function load(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export default function ValigiaPage() {
  const [tema, setTema] = useState(VALIGIA_TEMI[0] ?? "Arte e Artigianato");
  const [spunte, setSpunte] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSpunte(load());
  }, []);

  function toggle(id: string) {
    setSpunte((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* localStorage non disponibile */
      }
      return next;
    });
  }

  const itemsTema = VALIGIA_PER_TEMA[tema] ?? [];
  const tutti = [...VALIGIA_GENERALE, ...itemsTema];
  const pronti = tutti.filter((i) => spunte[i.id]).length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Valigia del partecipante</h1>
      <p className="mt-2 text-inchiostro/70">
        Cosa portare al festival? La lista cambia in base al tema del laboratorio: scegli il
        tema e spunta quello che hai già preparato. Le spunte restano salvate sul tuo dispositivo.
      </p>

      <div className="mt-6">
        <label>
          <span className="label">Tema del laboratorio</span>
          <select className="input max-w-xl" value={tema} onChange={(e) => setTema(e.target.value)}>
            {VALIGIA_TEMI.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-4 text-sm font-bold">
        Pronto: {pronti} / {tutti.length}
      </p>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-inchiostro/10">
        <div className="h-full bg-turchese transition-[transform,opacity,background-color,border-color] duration-200" style={{ width: `${tutti.length ? (pronti / tutti.length) * 100 : 0}%` }} />
      </div>

      <section className="card mt-6">
        <h2 className="font-bold text-lg">Sempre utili</h2>
        <ul className="mt-3 space-y-2">
          {VALIGIA_GENERALE.map((item) => (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl px-2 py-2 hover:bg-inchiostro/5">
                <input
                  type="checkbox"
                  checked={!!spunte[item.id]}
                  onChange={() => toggle(item.id)}
                  className="h-6 w-6 shrink-0 accent-[#0D7A86]"
                />
                <span className={spunte[item.id] ? "text-inchiostro/70 line-through" : "font-bold"}>{item.testo}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-4">
        <h2 className="font-bold text-lg">Per {tema}</h2>
        <ul className="mt-3 space-y-2">
          {itemsTema.map((item) => (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl px-2 py-2 hover:bg-inchiostro/5">
                <input
                  type="checkbox"
                  checked={!!spunte[item.id]}
                  onChange={() => toggle(item.id)}
                  className="h-6 w-6 shrink-0 accent-[#0D7A86]"
                />
                <span className={spunte[item.id] ? "text-inchiostro/70 line-through" : "font-bold"}>{item.testo}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
