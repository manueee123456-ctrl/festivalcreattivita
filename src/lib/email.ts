import { sendEmailBrevo } from "./brevo";
import type { Workshop } from "@/db";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";



function layout(titolo: string, corpo: string): string {
  return `<!doctype html><html lang="it"><body style="font-family:system-ui,sans-serif;background:#FFF8E7;padding:24px;color:#123240">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border-top:6px solid #FFC53D">
<h1 style="margin:0 0 8px;font-size:22px">Creattività — Festival della Didattica Creativa</h1>
<h2 style="margin:0 0 16px;font-size:18px">${titolo}</h2>
<div style="font-size:15px;line-height:1.6">${corpo}</div>
<p style="margin-top:24px;font-size:13px;color:#666">Miramare (Rimini) · 2–4 settembre 2027 · Ingresso gratuito<br/>Scuola Agostino Di Duccio · Parco Spina Verde · Parco del Mare</p>
</div></body></html>`;
}

function formatDataOra(iso: string): string {
  return new Date(iso).toLocaleString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export async function sendWelcomeEmail(to: string, nome: string) {
  return sendEmailBrevo({
    to: [{ email: to, name: nome }],
    subject: "Benvenuto/a a Creattività!",
    htmlContent: layout(
      `Ciao ${escapeHtml(nome)}, benvenuto/a!`,
      `<p>La tua iscrizione a <strong>Creattività – Festival della Didattica Creativa</strong> è andata a buon fine.</p>
       <p>Dal <strong>2 al 4 settembre 2027</strong> a Miramare (Rimini) ti aspettano laboratori gratuiti di arte, natura, cucina, teatro e sport per ragazze e ragazzi dai 10 ai 14 anni e per tutta la famiglia.</p>
       <p><a href="${APP_URL}/workshops" style="display:inline-block;background:#FFC53D;color:#123240;padding:12px 20px;border-radius:999px;font-weight:700;text-decoration:none">Sfoglia i laboratori e prenota →</a></p>
       <p>A presto!<br/>Il gruppo Ci.Vi.Vo. “Creattività”</p>`,
    ),
  });
}

export async function sendOtpEmail(to: string, nome: string, code: string, purpose: "register" | "reset") {
  const isRegister = purpose === "register";
  const result = await sendEmailBrevo({
    to: [{ email: to, name: nome }],
    subject: isRegister ? "Il tuo codice di verifica — Creattività" : "Il tuo codice per reimpostare la password — Creattività",
    htmlContent: layout(
      isRegister ? "Verifica la tua email" : "Reimposta la password",
      isRegister
        ? `<p>Ciao ${escapeHtml(nome)}, per completare l'iscrizione a <strong>Creattività</strong> inserisci questo codice di verifica:</p>
           <p style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;background:#FFF8E7;border-radius:12px;padding:16px 8px">${code}</p>
           <p>Il codice è valido per <strong>10 minuti</strong>. Se non hai chiesto tu l'iscrizione, ignora questa email.</p>`
        : `<p>Ciao ${escapeHtml(nome)}, hai chiesto di reimpostare la password del tuo account Creattività. Inserisci questo codice:</p>
           <p style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;background:#FFF8E7;border-radius:12px;padding:16px 8px">${code}</p>
           <p>Il codice è valido per <strong>10 minuti</strong>. Se non hai chiesto tu il reset, ignora questa email: la tua password resta invariata.</p>`,
    ),
  });
  // Sviluppo senza Brevo: il codice viene loggato in console così il flusso
  // resta testabile in locale (in produzione Brevo è configurato e il log non avviene).
  if (!result.ok && process.env.NODE_ENV !== "production") {
    console.warn(`[OTP dev] Codice ${purpose} per ${to}: ${code} (valido 10 minuti)`);
  }
  return result;
}

export async function sendWaitlistFreedEmail(
  to: string,
  nome: string,
  workshop: Workshop,
  participantFirstName: string,
) {
  return sendEmailBrevo({
    to: [{ email: to, name: nome }],
    subject: `Si è liberato un posto: ${workshop.titolo}`,
    htmlContent: layout(
      "Si è liberato un posto!",
      `<p>Ciao ${escapeHtml(nome)}, buona notizia: si è liberato un posto per <strong>${escapeHtml(workshop.titolo)}</strong> (${formatDataOra(workshop.dataOra)}, ${escapeHtml(workshop.luogo)}), il laboratorio per cui ${escapeHtml(participantFirstName)} era in lista d'attesa.</p>
       <p>I posti in lista d'attesa vengono assegnati in ordine di iscrizione: affrettati, il posto potrebbe andare a qualcun altro.</p>
       <p><a href="${APP_URL}/workshops?prenota=${workshop.id}" style="display:inline-block;background:#FFC53D;color:#123240;padding:12px 20px;border-radius:999px;font-weight:700;text-decoration:none">Prenota ora →</a></p>
       <p>Se non ti interessa più, puoi uscire dalla lista d'attesa da <a href="${APP_URL}/mie-prenotazioni">Le mie prenotazioni</a>.</p>`,
    ),
  });
}

/** Escape dei dati inseriti dall'utente prima di metterli nell'HTML dell'email. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type ParticipantInfo = {
  firstName: string;
  lastName: string;
  age: number;
  extraInfo?: string | null;
  /** Codice personale del biglietto (QR) per questo partecipante. */
  code?: string | null;
};

export async function sendBookingConfirmationEmail(
  to: string,
  nome: string,
  workshop: Workshop,
  participant?: ParticipantInfo,
  participants?: ParticipantInfo[],
) {
  const list = participants && participants.length > 0 ? participants : participant ? [participant] : [];
  const participantHtml = list
    .map(
      (p) =>
        `<li>Partecipante: <strong>${escapeHtml(p.firstName)} ${escapeHtml(p.lastName)}</strong> — ${p.age} anni${p.code ? ` — codice biglietto: <strong>${escapeHtml(p.code)}</strong>` : ""}</li>
       ${p.extraInfo ? `<li>Info in più: ${escapeHtml(p.extraInfo)}</li>` : ""}`,
    )
    .join("");
  return sendEmailBrevo({
    to: [{ email: to, name: nome }],
    subject: `Prenotazione confermata: ${workshop.titolo}`,
    htmlContent: layout(
      "Prenotazione confermata!",
      `<p>Ciao ${escapeHtml(nome)}, ${list.length > 1 ? "i vostri posti sono confermati" : "il tuo posto è confermato"}:</p>
       <ul>
         <li><strong>${escapeHtml(workshop.titolo)}</strong> (${escapeHtml(workshop.categoria)})</li>
         <li>Luogo: ${escapeHtml(workshop.luogo)}</li>
         <li>Quando: ${formatDataOra(workshop.dataOra)}</li>
         ${participantHtml}
       </ul>
       <p>All'ingresso mostra il <strong>QR personale</strong> di ogni partecipante da <a href="${APP_URL}/mie-prenotazioni">Le mie prenotazioni</a> (il codice è anche in questa email). Presentati con qualche minuto di anticipo. Se non puoi venire, disdici da <a href="${APP_URL}/mie-prenotazioni">Le mie prenotazioni</a> così liberi il posto per un altro ragazzo o un'altra ragazza.</p>
       <p>Buon festival!<br/>Il gruppo Ci.Vi.Vo. “Creattività”</p>`,
    ),
  });
}

export async function sendBookingCancellationEmail(
  to: string,
  nome: string,
  workshop: Workshop,
) {
  return sendEmailBrevo({
    to: [{ email: to, name: nome }],
    subject: `Prenotazione cancellata: ${workshop.titolo}`,
    htmlContent: layout(
      "Prenotazione cancellata",
      `<p>Ciao ${escapeHtml(nome)}, abbiamo cancellato la tua prenotazione per <strong>${escapeHtml(workshop.titolo)}</strong> (${formatDataOra(workshop.dataOra)}, ${escapeHtml(workshop.luogo)}).</p>
       <p>Il posto è stato liberato. Puoi sempre prenotare un altro laboratorio da <a href="${APP_URL}/workshops">qui</a>.</p>`,
    ),
  });
}
