/**
 * Client minimale per le API transazionali di Brevo (ex Sendinblue).
 * POST https://api.brevo.com/v3/smtp/email  con header api-key.
 *
 * Regola A4: se Brevo non è configurato (chiave o mittente mancanti)
 * l'invio FALLISCE in modo esplicito ({ ok:false, error:"email_non_configurata" })
 * e chi chiama deve dirlo all'utente. Mai dichiarare "inviata" un'email
 * che non è partita. In sviluppo (NODE_ENV != production) il codice OTP
 * viene loggato da email.ts per restare testabile in locale.
 */

export type BrevoRecipient = { email: string; name?: string };

export type SendEmailInput = {
  to: BrevoRecipient[];
  subject: string;
  htmlContent: string;
  textContent?: string;
  replyTo?: BrevoRecipient;
};

export type BrevoResult = { ok: boolean; messageId?: string; error?: string };

/** true solo se chiave API E mittente sono presenti. */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL);
}

function sender(): BrevoRecipient {
  const email = process.env.BREVO_SENDER_EMAIL;
  const name = process.env.BREVO_SENDER_NAME ?? "Creattività Festival";
  if (!email) throw new Error("BREVO_SENDER_EMAIL mancante nelle variabili d'ambiente");
  return { email, name };
}

export async function sendEmailBrevo(input: SendEmailInput): Promise<BrevoResult> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey || !process.env.BREVO_SENDER_EMAIL) {
    const missing = [
      !apiKey ? "BREVO_API_KEY" : null,
      !process.env.BREVO_SENDER_EMAIL ? "BREVO_SENDER_EMAIL" : null,
    ].filter(Boolean).join(", ");
    // Log server senza segreti e senza contenuto: solo cosa manca.
    console.error(`[Brevo] Email NON inviata: configurazione incompleta (${missing} mancante).`);
    return { ok: false, error: "email_non_configurata" };
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: sender(),
        to: input.to,
        subject: input.subject,
        htmlContent: input.htmlContent,
        textContent: input.textContent,
        replyTo: input.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const body = (await res.text().catch(() => "")).slice(0, 300);
      console.error("[Brevo] Invio fallito, stato", res.status, body);
      return { ok: false, error: `brevo_${res.status}` };
    }

    const data = (await res.json().catch(() => ({}))) as { messageId?: string };
    return { ok: true, messageId: data.messageId };
  } catch (err) {
    console.error("[Brevo] Errore di rete/timeout nell'invio:", err instanceof Error ? err.name : "errore");
    return { ok: false, error: "brevo_rete" };
  }
}
