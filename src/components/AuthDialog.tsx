"use client";

/**
 * Popup unico di accesso (Manuel 19/12 sera): Login, Registrazione con
 * OTP email, Password dimenticata e Reset vivono in un popup apribile
 * dall'header e dal tasto Prenota, senza perdere la pagina/laboratorio.
 * Le rotte /login /register /forgot-password /reset-password restano
 * come fallback (link diretti, email, JS limitato).
 * Dopo l'accesso riuscito: se chi ha aperto il popup ha passato una
 * callback (Prenota), viene chiamata subito e il popup prenotazione si
 * riapre da solo; altrimenti si resta sulla pagina e l'header si aggiorna
 * via evento "creattivita:auth".
 */
import { createContext, useCallback, useContext, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useDialog } from "@/components/useDialog";
import { useToast } from "@/components/interactions/Toast";

export type AuthMode = "login" | "register" | "otp" | "forgot" | "reset";
export type AuthUser = { nome: string; cognome: string; email?: string; role?: string };
type OpenAuth = (mode?: AuthMode, onSuccess?: (user: AuthUser) => void) => void;

const Ctx = createContext<OpenAuth>(() => {});
export const useAuthDialog = () => useContext(Ctx);

const TITOLI: Record<AuthMode, string> = {
  login: "Accedi",
  register: "Iscriviti gratis",
  otp: "Verifica la tua email",
  forgot: "Password dimenticata?",
  reset: "Crea una nuova password",
};

/** Guscio popup: montato solo da aperto, così useDialog (focus trap,
 * blocco scroll) non gira mai a popup chiuso. */
function AuthShell({ label, shake, onClose, children }: {
  label: string; shake: boolean; onClose: () => void; children: React.ReactNode;
}) {
  const ref = useDialog<HTMLDivElement>(onClose);
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#123240]/60 sm:items-center sm:p-4"
      role="dialog" aria-modal="true" aria-label={label} onClick={onClose}>
      <div ref={ref}
        className={`card max-h-[100dvh] w-full max-w-md overflow-y-auto rounded-b-none sm:max-h-[92vh] sm:rounded-b-[6px] ${shake ? "mi-shake" : ""}`}
        onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useState<AuthMode | null>(null);
  const onSuccessRef = useRef<((user: AuthUser) => void) | null>(null);
  const [form, setForm] = useState({ nome: "", cognome: "", email: "", password: "" });
  const [code, setCode] = useState("");
  const [confirm, setConfirm] = useState("");
  const [consenso, setConsenso] = useState(false);
  const [genitore, setGenitore] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [, setShakeKey] = useState(0);

  const open = useCallback<OpenAuth>((m = "login", onSuccess) => {
    onSuccessRef.current = onSuccess ?? null;
    setError(""); setInfo(""); setCode(""); setConfirm("");
    setMode(m);
  }, []);
  const close = useCallback(() => { setMode(null); onSuccessRef.current = null; }, []);

  function fail(msg: string) { setError(msg); setShakeKey((k) => k + 1); toast.err(msg); }
  function vai(m: AuthMode) { setError(""); setInfo(""); setMode(m); }
  function set(k: keyof typeof form, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function post(url: string, body: unknown) {
    const res = await fetch(url, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return { res, data: await res.json().catch(() => ({})) };
  }

  function riuscito(user: AuthUser, msg: string) {
    toast.ok(msg);
    window.dispatchEvent(new CustomEvent("creattivita:auth", { detail: user }));
    const cb = onSuccessRef.current;
    setMode(null); onSuccessRef.current = null;
    router.refresh();
    if (cb) cb(user); // es. Prenota: riapre subito il popup del laboratorio
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !mode) return;
    setError(""); setInfo(""); setBusy(true);
    try {
      if (mode === "login") {
        const { res, data } = await post("/api/auth/login", { email: form.email, password: form.password });
        if (!res.ok) return fail(data.error ?? "Accesso non riuscito.");
        riuscito(data.user ?? { nome: "", cognome: "" }, "Accesso riuscito! Bentornato/a.");
      } else if (mode === "register") {
        if (!genitore) return fail("L'account va creato da un genitore/responsabile o da un maggiorenne: conferma la dichiarazione.");
        if (!consenso) return fail("Per iscriverti devi confermare di aver letto privacy e cookie policy e accettare i termini.");
        const { res, data } = await post("/api/auth/register-request", { ...form, parentDeclaration: genitore, privacyAck: consenso });
        if (!res.ok) return fail(data.error ?? "Registrazione non riuscita.");
        setInfo(data.message ?? "Ti abbiamo inviato un codice di verifica via email.");
        toast.ok("Codice inviato! Controlla la tua email.");
        setMode("otp");
      } else if (mode === "otp") {
        const { res, data } = await post("/api/auth/register-verify", { email: form.email, code });
        if (!res.ok) return fail(data.error ?? "Verifica non riuscita.");
        riuscito(data.user ?? { nome: form.nome, cognome: form.cognome }, "Account creato! Benvenuto/a a Creattività.");
      } else if (mode === "forgot") {
        const { res, data } = await post("/api/auth/forgot-password", { email: form.email });
        if (!res.ok) return fail(data.error ?? "Richiesta non riuscita.");
        setInfo("Se l'email è registrata, riceverai un codice di 6 cifre (valido 10 minuti).");
        setMode("reset");
      } else if (mode === "reset") {
        if (form.password !== confirm) return fail("Le due password non coincidono.");
        const { res, data } = await post("/api/auth/reset-password", { email: form.email, code, password: form.password });
        if (!res.ok) return fail(data.error ?? "Reset non riuscito.");
        toast.ok("Password aggiornata. Ora puoi accedere.");
        setForm((f) => ({ ...f, password: "" })); setConfirm(""); setCode("");
        setMode("login");
      }
    } catch {
      fail("Connessione non riuscita. Riprova tra un attimo.");
    } finally { setBusy(false); }
  }

  async function reinvia() {
    setBusy(true); setError("");
    const { res, data } = await post("/api/auth/register-request", { ...form, parentDeclaration: genitore, privacyAck: consenso });
    setBusy(false);
    if (!res.ok) return fail(data.error ?? "Invio non riuscito.");
    setInfo("Nuovo codice inviato: controlla la tua email (valido 10 minuti).");
  }

  const codiceInput = (
    <label>
      <span className="label">Codice di verifica (6 cifre)</span>
      <input className="input text-center text-2xl font-bold tracking-[0.5em]" required inputMode="numeric"
        autoComplete="one-time-code" maxLength={6} value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" />
    </label>
  );
  const emailInput = (
    <label>
      <span className="label">Email</span>
      <input className="input" type="email" required value={form.email}
        onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="nome@email.it" />
    </label>
  );

  return (
    <Ctx.Provider value={open}>
      {children}
      {mode && (
        <AuthShell label={TITOLI[mode]} shake={!!error} onClose={close}>
            <div className="sea-bar -mx-6 -mt-6 mb-5 h-2" aria-hidden="true" />
            <div className="flex items-start justify-between gap-3">
              <h2 className="poster text-4xl">{TITOLI[mode]}</h2>
              <button type="button" onClick={close} aria-label="Chiudi"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] hover:bg-inchiostro/10">
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>
            {mode === "register" && <p className="mt-1 text-[15px] text-inchiostro/75">Un account gratuito per prenotare i laboratori. L&apos;account è del genitore/responsabile, che prenota per i ragazzi di 10–14 anni. Ti mandiamo un codice di verifica via email.</p>}
            {mode === "login" && <p className="mt-1 text-[15px] text-inchiostro/75">Bentornato/a a Creattività.</p>}
            {mode === "otp" && <p className="mt-1 text-[15px] text-inchiostro/75">Codice di 6 cifre inviato a <strong>{form.email}</strong>, valido 10 minuti.</p>}
            {mode === "forgot" && <p className="mt-1 text-[15px] text-inchiostro/75">Inserisci l&apos;email dell&apos;account: ti mandiamo un codice per crearne una nuova.</p>}
            {info && <p className="mt-4 rounded-[4px] bg-foglia-700 px-4 py-3 text-sm font-bold text-white" role="status">{info}</p>}
            {error && <p className="mt-4 rounded-[4px] bg-danger px-4 py-3 text-sm font-bold text-white" role="alert">{error}</p>}

            <form onSubmit={submit} className="mt-5 space-y-4">
              {mode === "register" && (
                <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                  <label><span className="label">Nome</span>
                    <input className="input" required minLength={2} value={form.nome} onChange={(e) => set("nome", e.target.value)} autoComplete="given-name" /></label>
                  <label><span className="label">Cognome</span>
                    <input className="input" required minLength={2} value={form.cognome} onChange={(e) => set("cognome", e.target.value)} autoComplete="family-name" /></label>
                </div>
              )}
              {(mode === "login" || mode === "register" || mode === "forgot" || mode === "reset") && emailInput}
              {(mode === "otp" || mode === "reset") && codiceInput}
              {(mode === "login" || mode === "register" || mode === "reset") && (
                <label>
                  <span className="label">{mode === "reset" ? "Nuova password" : "Password"}</span>
                  <input className="input" type="password" required minLength={mode === "login" ? undefined : 8}
                    value={form.password} onChange={(e) => set("password", e.target.value)}
                    autoComplete={mode === "login" ? "current-password" : "new-password"} />
                  {mode !== "login" && <span className="text-xs text-inchiostro/70">Minimo 8 caratteri, con una maiuscola, un numero e un carattere speciale.</span>}
                </label>
              )}
              {mode === "reset" && (
                <label><span className="label">Ripeti la nuova password</span>
                  <input className="input" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></label>
              )}
              {mode === "register" && (
                <>
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" checked={genitore} onChange={(e) => setGenitore(e.target.checked)} required className="mt-1 h-5 w-5 shrink-0 accent-[#0D7A86]" />
                    <span>Sono un genitore/responsabile (o un maggiorenne) e creo l&apos;account per prenotare per ragazzi di 10–14 anni.</span>
                  </label>
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" checked={consenso} onChange={(e) => setConsenso(e.target.checked)} required className="mt-1 h-5 w-5 shrink-0 accent-[#0D7A86]" />
                    <span>Ho letto l&apos;<Link href="/privacy" onClick={close} className="font-bold text-mare underline">informativa privacy</Link> e la <Link href="/cookie" onClick={close} className="font-bold text-mare underline">cookie policy</Link> e accetto i <Link href="/termini" onClick={close} className="font-bold text-mare underline">termini e condizioni</Link>. I dati dell&apos;account servono per accesso, prenotazioni gratuite e QR di ingresso.</span>
                  </label>
                </>
              )}
              <button className="btn-primary w-full" disabled={busy || ((mode === "otp" || mode === "reset") && code.length !== 6)}>
                {busy ? "Un attimo…" : mode === "login" ? "Accedi" : mode === "register" ? "Continua: invia il codice" : mode === "otp" ? "Verifica e crea l'account" : mode === "forgot" ? "Invia il codice di reset" : "Reimposta la password"}
              </button>
            </form>

            <div className="mt-4 space-y-2 text-center text-sm">
              {mode === "login" && <>
                <button type="button" className="font-bold text-mare underline" onClick={() => vai("forgot")}>Password dimenticata?</button>
                <p className="text-inchiostro/75">Non hai un account? <button type="button" className="font-bold text-mare underline" onClick={() => vai("register")}>Iscriviti gratis</button></p>
              </>}
              {mode === "register" && <p className="text-inchiostro/75">Hai già un account? <button type="button" className="font-bold text-mare underline" onClick={() => vai("login")}>Accedi</button></p>}
              {mode === "otp" && <>
                <button type="button" className="btn-ghost w-full" disabled={busy} onClick={() => void reinvia()}>Non è arrivato? Reinvia il codice</button>
                <button type="button" className="font-bold text-mare underline" onClick={() => vai("register")}>← Correggi i dati</button>
              </>}
              {(mode === "forgot" || mode === "reset") &&
                <button type="button" className="font-bold text-mare underline" onClick={() => vai("login")}>Torna all&apos;accesso</button>}
            </div>
        </AuthShell>
      )}
    </Ctx.Provider>
  );
}

/** Tasto che apre il popup auth (usabile anche da pagine server: hero). */
export function AuthButton({ mode = "register", className, children }: {
  mode?: AuthMode; className?: string; children: React.ReactNode;
}) {
  const open = useAuthDialog();
  return <button type="button" className={className} onClick={() => open(mode)}>{children}</button>;
}
