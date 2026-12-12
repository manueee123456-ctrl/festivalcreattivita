/**
 * Client minimale per le API transazionali di Brevo (ex Sendinblue).
 * POST https://api.brevo.com/v3/smtp/email  con header api-key.
 * Nessuna dipendenza SDK: una fetch è sufficiente e resta tipizzata.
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

function sender(): BrevoRecipient {
  const email = process.env.BREVO_SENDER_EMAIL;
  const name = process.env.BREVO_SENDER_NAME ?? "Creattività Festival";
  if (!email) throw new Error("BREVO_SENDER_EMAIL mancante in .env.local");
  return { email, name };
}

export async function sendEmailBrevo(input: SendEmailInput): Promise<BrevoResult> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    // In sviluppo senza chiave non si blocca il flusso: si logga e si prosegue.
    console.warn("[Brevo] BREVO_API_KEY mancante: email non inviata.", {
      to: input.to,
      subject: input.subject,
    });
    return { ok: false, error: "BREVO_API_KEY mancante" };
  }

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
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("[Brevo] Invio fallito:", res.status, body);
    return { ok: false, error: `Brevo ${res.status}: ${body}` };
  }

  const data = (await res.json().catch(() => ({}))) as { messageId?: string };
  return { ok: true, messageId: data.messageId };
}
