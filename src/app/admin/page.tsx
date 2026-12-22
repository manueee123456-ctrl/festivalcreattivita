"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDataOra } from "@/components/WorkshopCard";
import { NumberPopIn } from "@/components/interactions/MicroInteractions";
import { useToast } from "@/components/interactions/Toast";

// Costanti duplicate qui (Client Component: non importare "@/db", che crea il client Turso).
const CATEGORIE = ["Arte e Artigianato", "Natura e Ambiente", "Cucina", "Teatro e Narrazione", "Sport e Movimento", "Evento speciale"];
const LUOGHI = ["Scuola Agostino Di Duccio (Viale Parigi)", "Parco Spina Verde", "Parco del Mare (Lungomare)"];
const RUOLI = ["user", "admin", "controllore", "helper"] as const;

type Workshop = { id: number; titolo: string; descrizione: string; categoria: string; luogo: string; dataOra: string; postiTotali: number; postiDisponibili: number; phoneOnly?: boolean };
type Stats = { utenti: number; prenotazioni: number; laboratori: number; postiTotali: number; postiOccupati: number; tassoRiempimento: number; perWorkshop: { id: number; titolo: string; dataOra: string; postiTotali: number; postiDisponibili: number; occupati: number; riempimento: number; inAttesa?: number }[] };
type Utente = { id: number; nome: string; cognome: string; email: string; role: string; createdAt: string };
type Iscritto = {
  bookingId: number;
  nome: string;
  cognome: string;
  email: string;
  prenotatoIl: string;
  participantFirstName?: string | null;
  participantLastName?: string | null;
  participantAge?: number | null;
  extraInfo?: string | null;
};
type Annuncio = { id: number; titolo: string; testo: string; badge: string; imageUrl?: string | null; createdAt: string };
type Sponsor = { id: number; nome: string; tipo: string; descrizione: string; logoUrl?: string | null; sitoUrl?: string | null; ordine: number };
type SiteSettings = {
  titolo: string; sottotitolo: string; dateTesto: string; heroTitolo: string; heroTesto: string;
  chiSiamo: string; emailAssistenza: string; telefonoAssistenza: string; prenotazioniInPausa: boolean;
  categorie: string[]; luoghi: string[];
};
type ThemeSettings = { sole: string; corallo: string; mare: string; turchese: string; foglia: string; crema: string; inchiostro: string; sabbia: string };

const emptyForm = { titolo: "", descrizione: "", categoria: CATEGORIE[0], luogo: LUOGHI[0], dataOra: "2027-09-02T10:00", postiTotali: 20, phoneOnly: false };

function toInputValue(iso: string) {
  // "2027-09-02T10:00:00+02:00" -> "2027-09-02T10:00" (datetime-local)
  return iso.slice(0, 16);
}
function fromInputValue(v: string) {
  // datetime-local -> ISO con fuso di Roma (settembre = +02:00)
  return `${v}:00+02:00`;
}

type Tab = "panoramica" | "laboratori" | "iscritti" | "email" | "ruoli" | "impostazioni" | "aspetto" | "annunci" | "sponsor";

export default function AdminPage() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("panoramica");
  const [stats, setStats] = useState<Stats | null>(null);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [users, setUsers] = useState<Utente[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [iscrittiWsId, setIscrittiWsId] = useState<number | "">("");
  const [iscritti, setIscritti] = useState<Iscritto[]>([]);
  const [iscrittiTitolo, setIscrittiTitolo] = useState("");

  const [emailForm, setEmailForm] = useState({ userId: "", email: "", subject: "", message: "" });

  const [site, setSite] = useState<SiteSettings | null>(null);
  const [theme, setTheme] = useState<ThemeSettings | null>(null);
  const [annunci, setAnnunci] = useState<Annuncio[]>([]);
  const [sponsorList, setSponsorList] = useState<Sponsor[]>([]);
  const [annuncioForm, setAnnuncioForm] = useState({ titolo: "", testo: "", badge: "info", imageUrl: "" });
  const [sponsorForm, setSponsorForm] = useState({ nome: "", tipo: "sponsor", descrizione: "", logoUrl: "", sitoUrl: "", ordine: 0 });

  const loadAll = useCallback(async () => {
    const [s, w, u, settings, a, sp] = await Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()).catch(() => null),
      fetch("/api/workshops").then((r) => r.json()).catch(() => null),
      fetch("/api/admin/users").then((r) => r.json()).catch(() => null),
      fetch("/api/settings").then((r) => r.json()).catch(() => null),
      fetch("/api/announcements").then((r) => r.json()).catch(() => null),
      fetch("/api/sponsors").then((r) => r.json()).catch(() => null),
    ]);
    if (s && !s.error) setStats(s);
    if (s?.error) setErr(s.error);
    if (w?.workshops) setWorkshops(w.workshops);
    if (u?.users) setUsers(u.users);
    if (settings?.site) setSite(settings.site);
    if (settings?.theme) setTheme(settings.theme);
    if (a?.announcements) setAnnunci(a.announcements);
    if (sp?.sponsors) setSponsorList(sp.sponsors);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function loadIscritti(wsId: number) {
    const res = await fetch(`/api/admin/workshops/${wsId}/bookings`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(data.error ?? "Errore nel caricamento degli iscritti.");
      return;
    }
    setIscritti(data.iscritti ?? []);
    setIscrittiTitolo(data.workshop?.titolo ?? "");
  }

  function startEdit(w: Workshop) {
    setEditingId(w.id);
    setForm({ titolo: w.titolo, descrizione: w.descrizione, categoria: w.categoria, luogo: w.luogo, dataOra: toInputValue(w.dataOra), postiTotali: w.postiTotali, phoneOnly: w.phoneOnly === true });
    setTab("laboratori");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveWorkshop(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const body = { ...form, dataOra: fromInputValue(form.dataOra), postiTotali: Number(form.postiTotali) };
    const res = await fetch(editingId ? `/api/workshops/${editingId}` : "/api/workshops", {
      method: editingId ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error ?? "Salvataggio non riuscito.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg(editingId ? "Laboratorio aggiornato." : "Laboratorio creato.");
    toast.ok(editingId ? "Laboratorio aggiornato." : "Laboratorio creato.");
    setForm(emptyForm);
    setEditingId(null);
    await loadAll();
  }

  async function deleteWorkshop(id: number, titolo: string) {
    if (!window.confirm(`Eliminare “${titolo}” e tutte le sue prenotazioni?`)) return;
    const res = await fetch(`/api/workshops/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const errMsg = data.error ?? "Eliminazione non riuscita.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg("Laboratorio eliminato.");
    toast.ok("Laboratorio eliminato.");
    await loadAll();
  }

  async function sendEmail(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const body: Record<string, unknown> = { subject: emailForm.subject, message: emailForm.message };
    if (emailForm.userId) body.userId = Number(emailForm.userId);
    else if (emailForm.email) body.email = emailForm.email;
    const res = await fetch("/api/admin/send-email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error ?? "Invio non riuscito.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg(`Email inviata a ${data.to}.`);
    toast.ok(`Email inviata a ${data.to}.`);
    setEmailForm({ userId: "", email: "", subject: "", message: "" });
  }

  async function cambiaRuolo(userId: number, role: string) {
    const res = await fetch(`/api/admin/users/${userId}/role`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error ?? "Cambio di ruolo non riuscito.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg(`Ruolo aggiornato per ${data.user?.email ?? "l'utente"}.`);
    toast.ok("Ruolo aggiornato.");
    await loadAll();
  }

  async function salvaSite(e: React.FormEvent) {
    e.preventDefault();
    if (!site) return;
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ site }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error ?? "Salvataggio non riuscito.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg("Impostazioni salvate. La pausa prenotazioni ha effetto immediato.");
    toast.ok("Impostazioni salvate.");
  }

  async function salvaTema(e: React.FormEvent) {
    e.preventDefault();
    if (!theme) return;
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ theme }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error ?? "Salvataggio non riuscito.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg("Colori salvati. Ricarica la pagina per vederli applicati ovunque.");
    toast.ok("Colori salvati.");
  }

  async function salvaAnnuncio(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(annuncioForm),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error ?? "Pubblicazione non riuscita.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg("Annuncio pubblicato in bacheca.");
    toast.ok("Annuncio pubblicato.");
    setAnnuncioForm({ titolo: "", testo: "", badge: "info", imageUrl: "" });
    await loadAll();
  }

  async function eliminaAnnuncio(id: number) {
    if (!window.confirm("Eliminare questo annuncio?")) return;
    await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function salvaSponsor(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/sponsors", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...sponsorForm, ordine: Number(sponsorForm.ordine) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error ?? "Salvataggio non riuscito.";
      setErr(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg("Sponsor/patrocinio aggiunto.");
    toast.ok("Aggiunto.");
    setSponsorForm({ nome: "", tipo: "sponsor", descrizione: "", logoUrl: "", sitoUrl: "", ordine: 0 });
    await loadAll();
  }

  async function eliminaSponsor(id: number) {
    if (!window.confirm("Eliminare questa voce?")) return;
    await fetch(`/api/admin/sponsors/${id}`, { method: "DELETE" });
    await loadAll();
  }

  const tabBtn = (t: Tab, label: string) =>
    `btn ${tab === t ? "btn-primary" : "btn-ghost"} !px-4 !py-2`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="poster text-5xl sm:text-6xl">Pannello Admin</h1>
      <p className="mt-1 text-inchiostro/70">Solo per gli amministratori del festival.</p>
      {msg && <p className="mt-4 rounded-2xl bg-green-100 px-4 py-3 font-bold text-green-800">{msg}</p>}
      {err && <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 font-bold text-red-700">{err}</p>}

      <div className="mt-6 flex flex-wrap gap-2">
        <button className={tabBtn("panoramica", "Panoramica")} onClick={() => setTab("panoramica")}>Panoramica</button>
        <button className={tabBtn("laboratori", "Laboratori")} onClick={() => setTab("laboratori")}>Laboratori</button>
        <button className={tabBtn("iscritti", "Iscritti")} onClick={() => setTab("iscritti")}>Iscritti</button>
        <button className={tabBtn("ruoli", "Ruoli")} onClick={() => setTab("ruoli")}>Ruoli</button>
        <button className={tabBtn("impostazioni", "Impostazioni")} onClick={() => setTab("impostazioni")}>Impostazioni</button>
        <button className={tabBtn("aspetto", "Aspetto")} onClick={() => setTab("aspetto")}>Aspetto</button>
        <button className={tabBtn("annunci", "Annunci")} onClick={() => setTab("annunci")}>Annunci</button>
        <button className={tabBtn("sponsor", "Sponsor")} onClick={() => setTab("sponsor")}>Sponsor</button>
        <button className={tabBtn("email", "Email")} onClick={() => setTab("email")}>Invia email</button>
      </div>

      {tab === "panoramica" && stats && (
        <div className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Utenti iscritti", value: stats.utenti, suffix: "" },
              { label: "Prenotazioni totali", value: stats.prenotazioni, suffix: "" },
              { label: "Laboratori / eventi", value: stats.laboratori, suffix: "" },
              { label: "Riempimento", value: stats.tassoRiempimento, suffix: "%" },
            ].map((c) => (
              <div key={c.label} className="card text-center">
                <p className="poster text-5xl sm:text-6xl">
                  <NumberPopIn value={c.value} suffix={c.suffix} />
                </p>
                <p className="text-sm text-inchiostro/70">{c.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-inchiostro/70">Posti occupati: {stats.postiOccupati} / {stats.postiTotali}</p>
          <div className="card mt-4">
            <h2 className="font-bold text-lg mb-3">Riempimento per laboratorio</h2>
            <div className="space-y-3">
              {stats.perWorkshop.map((w) => (
                <div key={w.id}>
                  <div className="flex justify-between text-sm"><span className="font-bold">{w.titolo}</span><span>{w.occupati}/{w.postiTotali} · {w.riempimento}%{w.inAttesa ? ` · ${w.inAttesa} in attesa` : ""}</span></div>
                  <div className="h-3 rounded-full bg-inchiostro/10 overflow-hidden"><div className="h-full bg-sole" style={{ width: `${w.riempimento}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "laboratori" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={saveWorkshop} className="card h-fit">
            <h2 className="font-bold text-lg">{editingId ? "Modifica laboratorio" : "Nuovo laboratorio / evento"}</h2>
            <div className="mt-4 space-y-3">
              <label><span className="label">Titolo</span><input className="input" required value={form.titolo} onChange={(e) => setForm({ ...form, titolo: e.target.value })} /></label>
              <label><span className="label">Descrizione</span><textarea className="input" rows={3} value={form.descrizione} onChange={(e) => setForm({ ...form, descrizione: e.target.value })} /></label>
              <label><span className="label">Categoria</span><select className="input" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>{(site?.categorie ?? CATEGORIE).map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
              <label><span className="label">Luogo</span><select className="input" value={form.luogo} onChange={(e) => setForm({ ...form, luogo: e.target.value })}>{(site?.luoghi ?? LUOGHI).map((l) => <option key={l} value={l}>{l}</option>)}</select></label>
              <label><span className="label">Data e ora</span><input className="input" type="datetime-local" required value={form.dataOra} onChange={(e) => setForm({ ...form, dataOra: e.target.value })} /></label>
              <label><span className="label">Posti totali</span><input className="input" type="number" min={1} required value={form.postiTotali} onChange={(e) => setForm({ ...form, postiTotali: Number(e.target.value) })} /></label>
              <label className="flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={form.phoneOnly} onChange={(e) => setForm({ ...form, phoneOnly: e.target.checked })} className="h-5 w-5 accent-[#0D7A86]" />
                Prenotazione solo telefonica (niente prenotazione online per questo laboratorio)
              </label>
              <div className="flex gap-2">
                <button className="btn-primary flex-1">{editingId ? "Salva modifiche" : "Crea laboratorio"}</button>
                {editingId && <button type="button" className="btn-ghost" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Annulla</button>}
              </div>
            </div>
          </form>
          <div className="space-y-3">
            {workshops.map((w) => (
              <article key={w.id} className="card !p-4 flex flex-col gap-1">
                <div className="flex justify-between gap-2"><h3 className="font-bold">{w.titolo}</h3><span className="text-xs font-bold whitespace-nowrap">{w.postiDisponibili}/{w.postiTotali} liberi</span></div>
                <p className="text-sm text-inchiostro/70">{w.categoria} · {formatDataOra(w.dataOra)} · {w.luogo}</p>
                {w.phoneOnly && <p className="text-xs font-bold text-inchiostro/70">Solo telefono</p>}
                <div className="flex gap-2 mt-1">
                  <button className="btn-ghost !py-1.5 !px-3 text-sm" onClick={() => startEdit(w)}>Modifica</button>
                  <button className="btn-ghost !py-1.5 !px-3 text-sm !text-danger" onClick={() => deleteWorkshop(w.id, w.titolo)}>Elimina</button>
                  <button className="btn-ghost !py-1.5 !px-3 text-sm" onClick={() => { setIscrittiWsId(w.id); setTab("iscritti"); loadIscritti(w.id); }}>Vedi iscritti →</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === "iscritti" && (
        <div className="mt-6">
          <label><span className="label">Laboratorio</span>
            <select className="input max-w-xl" value={iscrittiWsId} onChange={(e) => { const id = Number(e.target.value); setIscrittiWsId(id); loadIscritti(id); }}>
              <option value="">— Seleziona un laboratorio —</option>
              {workshops.map((w) => <option key={w.id} value={w.id}>{w.titolo} — {formatDataOra(w.dataOra)}</option>)}
            </select>
          </label>
          {iscrittiTitolo && (
            <div className="card mt-4">
              <h2 className="font-bold text-lg">Iscritti a: {iscrittiTitolo} ({iscritti.length})</h2>
              {iscritti.length === 0 ? <p className="mt-2 text-sm text-inchiostro/70">Ancora nessun iscritto.</p> : (
                <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[680px] text-sm">
                  <thead><tr className="text-left border-b"><th className="py-2">Partecipante</th><th>Età</th><th>Email account</th><th>Info in più</th><th>Prenotato il</th></tr></thead>
                  <tbody>{iscritti.map((i) => (
                    <tr key={i.bookingId} className="border-b last:border-0 align-top">
                      <td className="py-2 pr-2 font-bold">
                        {i.participantFirstName ? `${i.participantLastName ?? ""} ${i.participantFirstName}`.trim() : `${i.cognome} ${i.nome}`}
                        {i.participantFirstName && <span className="block text-xs font-normal text-inchiostro/70">Account: {i.cognome} {i.nome}</span>}
                      </td>
                      <td className="py-2 pr-2 whitespace-nowrap">{i.participantAge ? `${i.participantAge} anni` : "—"}</td>
                      <td className="py-2 pr-2 break-all">{i.email}</td>
                      <td className="py-2 pr-2 break-words">{i.extraInfo || "—"}</td>
                      <td className="py-2 whitespace-nowrap">{new Date(i.prenotatoIl).toLocaleDateString("it-IT")}</td>
                    </tr>
                  ))}</tbody>
                </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "ruoli" && (
        <div className="card mt-6">
          <h2 className="font-bold text-lg">Ruoli degli utenti ({users.length})</h2>
          <p className="text-sm text-inchiostro/70 mt-1">
            <strong>Admin</strong>: tutto il pannello. <strong>Controllore</strong>: controllo accessi QR.{" "}
            <strong>Helper</strong>: supporto allo staff, senza accesso a prenotazioni o controlli QR. <strong>Utente</strong>: prenotazioni.
            Non puoi cambiare il tuo ruolo né togliere l&apos;admin all&apos;ultimo amministratore.
          </p>
          <div className="mt-4 space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-0">
                <p className="text-sm"><strong>{u.cognome} {u.nome}</strong> — <span className="break-all">{u.email}</span></p>
                <select
                  className="input !w-auto !min-h-[40px]"
                  value={u.role}
                  onChange={(e) => cambiaRuolo(u.id, e.target.value)}
                  aria-label={`Ruolo di ${u.email}`}
                >
                  {RUOLI.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "impostazioni" && site && (
        <form onSubmit={salvaSite} className="card mt-6 max-w-3xl space-y-4">
          <h2 className="font-bold text-lg">Impostazioni del festival</h2>
          <p className="text-sm text-inchiostro/70">Testi, date, categorie, luoghi e pausa prenotazioni: si modificano qui, senza toccare il codice.</p>
          <label><span className="label">Titolo del sito</span><input className="input" value={site.titolo} onChange={(e) => setSite({ ...site, titolo: e.target.value })} /></label>
          <label><span className="label">Sottotitolo (date e luogo)</span><input className="input" value={site.sottotitolo} onChange={(e) => setSite({ ...site, sottotitolo: e.target.value })} /></label>
          <label><span className="label">Date (testo breve)</span><input className="input" value={site.dateTesto} onChange={(e) => setSite({ ...site, dateTesto: e.target.value })} /></label>
          <label><span className="label">Titolo hero (home)</span><input className="input" value={site.heroTitolo} onChange={(e) => setSite({ ...site, heroTitolo: e.target.value })} /></label>
          <label><span className="label">Testo hero (home)</span><textarea className="input" rows={3} value={site.heroTesto} onChange={(e) => setSite({ ...site, heroTesto: e.target.value })} /></label>
          <label><span className="label">Chi siamo / organizzatori</span><textarea className="input" rows={2} value={site.chiSiamo} onChange={(e) => setSite({ ...site, chiSiamo: e.target.value })} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label">Email assistenza</span><input className="input" type="email" value={site.emailAssistenza} onChange={(e) => setSite({ ...site, emailAssistenza: e.target.value })} /></label>
            <label><span className="label">Telefono assistenza (opzionale)</span><input className="input" value={site.telefonoAssistenza} onChange={(e) => setSite({ ...site, telefonoAssistenza: e.target.value })} /></label>
          </div>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" checked={site.prenotazioniInPausa} onChange={(e) => setSite({ ...site, prenotazioniInPausa: e.target.checked })} className="h-5 w-5 accent-[#0D7A86]" />
            Prenotazioni in pausa (nessuna nuova prenotazione online)
          </label>
          <label><span className="label">Categorie (una per riga)</span><textarea className="input" rows={6} value={site.categorie.join("\n")} onChange={(e) => setSite({ ...site, categorie: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} /></label>
          <label><span className="label">Luoghi (uno per riga)</span><textarea className="input" rows={3} value={site.luoghi.join("\n")} onChange={(e) => setSite({ ...site, luoghi: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} /></label>
          <button className="btn-primary">Salva impostazioni</button>
        </form>
      )}

      {tab === "aspetto" && theme && (
        <form onSubmit={salvaTema} className="card mt-6 max-w-3xl space-y-4">
          <h2 className="font-bold text-lg">Aspetto: colori del sito</h2>
          <p className="text-sm text-inchiostro/70">
            Palette mediterranea/adriatica di default (blu mare, turchese, sabbia, corallo, giallo sole sobrio, verde foglia).
            Cambia i colori qui: si applicano a tutto il sito. Per tornare ai colori originali, reimposta questi valori:
            sole #FFC53D, corallo #FF6B4A, mare #0B4F6C, turchese #14919B, foglia #4A7C59, crema #FFF8E7, inchiostro #123240, sabbia #F2E7D5.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(Object.keys(theme) as (keyof ThemeSettings)[]).map((k) => (
              <label key={k}>
                <span className="label capitalize">{k}</span>
                <span className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme[k]}
                    onChange={(e) => setTheme({ ...theme, [k]: e.target.value })}
                    className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border-2 border-inchiostro/10 bg-white p-1"
                    aria-label={`Colore ${k}`}
                  />
                  <input className="input font-mono" value={theme[k]} onChange={(e) => setTheme({ ...theme, [k]: e.target.value })} />
                </span>
              </label>
            ))}
          </div>
          <button className="btn-primary">Salva colori</button>
        </form>
      )}

      {tab === "annunci" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={salvaAnnuncio} className="card h-fit">
            <h2 className="font-bold text-lg">Nuovo annuncio</h2>
            <div className="mt-4 space-y-3">
              <label><span className="label">Titolo</span><input className="input" required value={annuncioForm.titolo} onChange={(e) => setAnnuncioForm({ ...annuncioForm, titolo: e.target.value })} /></label>
              <label><span className="label">Testo</span><textarea className="input" rows={4} required value={annuncioForm.testo} onChange={(e) => setAnnuncioForm({ ...annuncioForm, testo: e.target.value })} /></label>
              <label><span className="label">Badge</span>
                <select className="input" value={annuncioForm.badge} onChange={(e) => setAnnuncioForm({ ...annuncioForm, badge: e.target.value })}>
                  <option value="info">ℹ️ Info</option>
                  <option value="avviso">Avviso</option>
                  <option value="ok">Buona notizia</option>
                </select>
              </label>
              <label><span className="label">Immagine (URL, opzionale)</span><input className="input" type="url" value={annuncioForm.imageUrl} onChange={(e) => setAnnuncioForm({ ...annuncioForm, imageUrl: e.target.value })} placeholder="https://…" /></label>
              <button className="btn-primary">Pubblica in bacheca</button>
            </div>
          </form>
          <div className="space-y-3">
            {annunci.map((a) => (
              <article key={a.id} className="card !p-4">
                <div className="flex justify-between gap-2">
                  <h3 className="font-bold">{a.titolo}</h3>
                  <span className="badge bg-inchiostro/10">{a.badge}</span>
                </div>
                <p className="mt-1 text-sm text-inchiostro/70 line-clamp-3">{a.testo}</p>
                <p className="mt-1 text-xs text-inchiostro/70">{new Date(a.createdAt).toLocaleDateString("it-IT")}</p>
                <button className="btn-ghost !py-1.5 !px-3 text-sm !text-danger mt-2" onClick={() => eliminaAnnuncio(a.id)}>Elimina</button>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === "sponsor" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={salvaSponsor} className="card h-fit">
            <h2 className="font-bold text-lg">Nuovo sponsor / patrocinio</h2>
            <div className="mt-4 space-y-3">
              <label><span className="label">Nome</span><input className="input" required value={sponsorForm.nome} onChange={(e) => setSponsorForm({ ...sponsorForm, nome: e.target.value })} /></label>
              <label><span className="label">Tipo</span>
                <select className="input" value={sponsorForm.tipo} onChange={(e) => setSponsorForm({ ...sponsorForm, tipo: e.target.value })}>
                  <option value="sponsor">Sponsor</option>
                  <option value="patrocinio">Patrocinio</option>
                </select>
              </label>
              <label><span className="label">Descrizione</span><textarea className="input" rows={3} value={sponsorForm.descrizione} onChange={(e) => setSponsorForm({ ...sponsorForm, descrizione: e.target.value })} /></label>
              <label><span className="label">Logo (URL, opzionale)</span><input className="input" value={sponsorForm.logoUrl} onChange={(e) => setSponsorForm({ ...sponsorForm, logoUrl: e.target.value })} placeholder="/sponsor-logos/….webp oppure https://…" /></label>
              {sponsorForm.logoUrl && (
                <div className="flex h-16 items-center justify-center overflow-hidden rounded-xl bg-white p-2 ring-1 ring-inchiostro/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sponsorForm.logoUrl} alt="Anteprima logo" className="max-h-full max-w-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                </div>
              )}
              <label><span className="label">Sito web (URL, opzionale)</span><input className="input" type="url" value={sponsorForm.sitoUrl} onChange={(e) => setSponsorForm({ ...sponsorForm, sitoUrl: e.target.value })} placeholder="https://…" /></label>
              <label><span className="label">Ordine (0 = primo)</span><input className="input" type="number" min={0} value={sponsorForm.ordine} onChange={(e) => setSponsorForm({ ...sponsorForm, ordine: Number(e.target.value) })} /></label>
              <button className="btn-primary">Aggiungi</button>
            </div>
          </form>
          <div className="space-y-3">
            {sponsorList.map((s) => (
              <article key={s.id} className="card !p-4">
                <div className="flex justify-between gap-2">
                  <h3 className="font-bold">{s.nome}</h3>
                  <span className="badge bg-inchiostro/10">{s.tipo}</span>
                </div>
                {s.logoUrl && (
                  <div className="mt-2 flex h-14 items-center justify-center overflow-hidden rounded-xl bg-white p-2 ring-1 ring-inchiostro/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.logoUrl} alt={`Logo ${s.nome}`} loading="lazy" className="max-h-full max-w-full object-contain" onError={(e) => { (e.target as HTMLImageElement).closest("div")?.remove(); }} />
                  </div>
                )}
                {s.descrizione && <p className="mt-1 text-sm text-inchiostro/70">{s.descrizione}</p>}
                <button className="btn-ghost !py-1.5 !px-3 text-sm !text-danger mt-2" onClick={() => eliminaSponsor(s.id)}>Elimina</button>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === "email" && (
        <form onSubmit={sendEmail} className="card mt-6 max-w-2xl">
          <h2 className="font-bold text-lg">Invia un&apos;email singola (via Brevo)</h2>
          <p className="text-sm text-inchiostro/70 mt-1">Seleziona un utente registrato oppure digita un indirizzo email. <strong>Solo comunicazioni di servizio legate al festival: vietato marketing o newsletter senza consenso separato.</strong> Non inserire dati sulla salute dei minori nelle email.</p>
          <div className="mt-4 space-y-3">
            <label><span className="label">Utente registrato</span>
              <select className="input" value={emailForm.userId} onChange={(e) => setEmailForm({ ...emailForm, userId: e.target.value, email: "" })}>
                <option value="">— oppure digita un&apos;email qui sotto —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.cognome} {u.nome} — {u.email}</option>)}
              </select>
            </label>
            <label><span className="label">Email (se non selezioni un utente)</span>
              <input className="input" type="email" value={emailForm.email} disabled={!!emailForm.userId} onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })} placeholder="nome@email.it" />
            </label>
            <label><span className="label">Oggetto</span><input className="input" required value={emailForm.subject} onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })} placeholder="Es. Conferma laboratorio di mosaico" /></label>
            <label><span className="label">Messaggio</span><textarea className="input" rows={6} required value={emailForm.message} onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })} placeholder="Scrivi il messaggio personalizzato…" /></label>
            <button className="btn-primary">Invia email </button>
          </div>
        </form>
      )}
    </div>
  );
}
