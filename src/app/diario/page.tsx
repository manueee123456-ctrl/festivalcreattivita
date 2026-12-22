"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/interactions/Toast";

/**
 * Diario del festival: attività fatte, note personali, esportazione.
 * Tutto in localStorage (nessun dato inviato al server): il diario è
 * personale e resta sul dispositivo. Esportazione in .txt o .json.
 */

type Voce = {
  id: string;
  data: string; // YYYY-MM-DD
  attivita: string;
  nota: string;
  fatto: boolean;
};

type WorkshopOption = { id: number; titolo: string; dataOra: string };

const STORAGE_KEY = "creattivita_diario_v1";

function load(): Voce[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Voce[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(voci: Voce[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(voci));
  } catch {
    /* localStorage non disponibile */
  }
}

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DiarioPage() {
  const toast = useToast();
  const [voci, setVoci] = useState<Voce[]>([]);
  const [workshops, setWorkshops] = useState<WorkshopOption[]>([]);
  const [attivita, setAttivita] = useState("");
  const [attivitaLibera, setAttivitaLibera] = useState("");
  const [nota, setNota] = useState("");
  const [data, setData] = useState("2027-09-02");

  useEffect(() => {
    setVoci(load());
    fetch("/api/workshops")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.workshops)) setWorkshops(d.workshops);
      })
      .catch(() => {});
  }, []);

  const fatte = useMemo(() => voci.filter((v) => v.fatto).length, [voci]);

  function aggiorna(nuove: Voce[]) {
    setVoci(nuove);
    save(nuove);
  }

  function aggiungi(e: React.FormEvent) {
    e.preventDefault();
    const titolo = attivita === "__libera__" ? attivitaLibera.trim() : attivita;
    if (!titolo) {
      toast.err("Scegli un'attività o scrivine una.");
      return;
    }
    const voce: Voce = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      data,
      attivita: titolo,
      nota: nota.trim(),
      fatto: true,
    };
    aggiorna([voce, ...voci]);
    setNota("");
    setAttivitaLibera("");
    toast.ok("Voce aggiunta al diario!");
  }

  function toggleFatto(id: string) {
    aggiorna(voci.map((v) => (v.id === id ? { ...v, fatto: !v.fatto } : v)));
  }

  function elimina(id: string) {
    if (!window.confirm("Eliminare questa voce del diario?")) return;
    aggiorna(voci.filter((v) => v.id !== id));
  }

  function esportaTxt() {
    const righe = [
      "Diario del festival — Creattività, Miramare (Rimini), 2–4 settembre 2027",
      "",
      ...voci.map(
        (v) =>
          `${v.data} — ${v.fatto ? "[fatta]" : "[da fare]"} ${v.attivita}${v.nota ? `\n  Note: ${v.nota}` : ""}`,
      ),
    ];
    download("diario-creattivita.txt", righe.join("\n"), "text/plain");
    toast.ok("Diario esportato in .txt");
  }

  function esportaJson() {
    download("diario-creattivita.json", JSON.stringify(voci, null, 2), "application/json");
    toast.ok("Diario esportato in .json");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="poster text-5xl sm:text-6xl">Diario del festival</h1>
      <p className="mt-2 text-inchiostro/70">
        Segna le attività che hai fatto e le tue note: il diario resta sul tuo dispositivo
        (non viene inviato a nessuno) e puoi esportarlo quando vuoi. Attenzione: resta su questo dispositivo, quindi chi usa questo telefono o browser può leggerlo.
      </p>
      <p className="mt-2 text-sm font-bold">
        Attività fatte: {fatte} / {voci.length}
      </p>

      <form onSubmit={aggiungi} className="card mt-6 space-y-3">
        <h2 className="font-bold text-lg">Aggiungi una voce</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label>
            <span className="label">Data</span>
            <input className="input" type="date" value={data} min="2027-09-02" max="2027-09-04" onChange={(e) => setData(e.target.value)} />
          </label>
          <label>
            <span className="label">Attività</span>
            <select className="input" value={attivita} onChange={(e) => setAttivita(e.target.value)}>
              <option value="">— Scegli un laboratorio —</option>
              {workshops.map((w) => (
                <option key={w.id} value={w.titolo}>{w.titolo}</option>
              ))}
              <option value="__libera__">Altra attività (scrivi tu)</option>
            </select>
          </label>
        </div>
        {attivita === "__libera__" && (
          <label>
            <span className="label">Attività (testo libero)</span>
            <input className="input" value={attivitaLibera} onChange={(e) => setAttivitaLibera(e.target.value)} placeholder="Es. Passeggiata sul lungomare al tramonto" />
          </label>
        )}
        <label>
          <span className="label">Note personali</span>
          <textarea className="input" rows={3} maxLength={1000} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Cosa ti è piaciuto? Cosa hai imparato? Con chi eri?" />
        </label>
        <button className="btn-primary">Aggiungi al diario</button>
      </form>

      <div className="mt-6 flex flex-wrap gap-2">
        <button className="btn-ghost" onClick={esportaTxt} disabled={voci.length === 0}>Esporta in .txt</button>
        <button className="btn-ghost" onClick={esportaJson} disabled={voci.length === 0}>Esporta in .json</button>
        <Link href="/backstage" className="btn-ghost">Vai al Backstage segreto →</Link>
      </div>

      {voci.length === 0 ? (
        <div className="card mt-6 text-center">
          <p className="font-bold text-lg">Il diario è ancora vuoto</p>
          <p className="text-inchiostro/70 mt-1">Aggiungi la prima attività: il festival è dal 2 al 4 settembre 2027.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {voci.map((v) => (
            <article key={v.id} className="card !p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-mare">
                    {new Date(`${v.data}T12:00:00`).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" })}
                  </p>
                  <h3 className={`font-bold text-lg ${v.fatto ? "" : "text-inchiostro/70 line-through"}`}>{v.attivita}</h3>
                  {v.nota && <p className="mt-1 text-sm text-inchiostro/75 whitespace-pre-wrap">{v.nota}</p>}
                </div>
                <button
                  type="button"
                  className="btn-ghost !py-1.5 !px-3 text-sm"
                  onClick={() => elimina(v.id)}
                  aria-label={`Elimina voce ${v.attivita}`}
                >
                  Elimina
                </button>
              </div>
              <label className="mt-3 flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={v.fatto} onChange={() => toggleFatto(v.id)} className="h-5 w-5 accent-[#0D7A86]" />
                {v.fatto ? "Fatta " : "Segna come fatta"}
              </label>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
