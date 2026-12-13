import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { sendEmailBrevo } from "@/lib/brevo";
import { escapeHtml } from "@/lib/email";

const Body = z.object({
  /** Indirizzo digitato a mano dall'admin (alternativo a userId). */
  email: z.string().trim().toLowerCase().email("Inserisci un indirizzo email valido.").optional(),
  /** Oppure ID di un utente registrato, selezionato dalla lista. */
  userId: z.number().int().positive().optional(),
  subject: z.string().trim().min(3, "L'oggetto è obbligatorio.").max(200),
  message: z.string().trim().min(1, "Il messaggio è obbligatorio.").max(10000),
});

/**
 * POST /api/admin/send-email — invio di UNA email singola via Brevo.
 * Destinatario: userId (utente registrato) oppure email digitata.
 * Il messaggio viene convertito in HTML semplice (a capo -> <br>) con escape.
 */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const { email, userId, subject, message } = parsed.data;
    if (!email && !userId) {
      return NextResponse.json({ error: "Seleziona un utente o digita un indirizzo email." }, { status: 400 });
    }

    let toEmail = email;
    let toName: string | undefined;
    if (userId) {
      const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!rows[0]) return NextResponse.json({ error: "Utente non trovato." }, { status: 404 });
      toEmail = rows[0].email;
      toName = `${rows[0].nome} ${rows[0].cognome}`;
    }
    if (!toEmail) return NextResponse.json({ error: "Indirizzo destinatario mancante." }, { status: 400 });

    const escaped = message
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>");
    const html = `<!doctype html><html lang="it"><body style="font-family:system-ui,sans-serif;background:#FFF8E7;padding:24px;color:#123240">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border-top:6px solid #FFC53D">
<h1 style="margin:0 0 16px;font-size:20px">Creattività — Festival della Didattica Creativa</h1>
<div style="font-size:15px;line-height:1.6">${escaped}</div>
<p style="margin-top:24px;font-size:13px;color:#666">Inviata da ${escapeHtml(admin.nome)} ${escapeHtml(admin.cognome)} (organizzazione Creattività, Miramare – Rimini).</p>
</div></body></html>`;

    const result = await sendEmailBrevo({
      to: [{ email: toEmail, name: toName }],
      subject,
      htmlContent: html,
      textContent: message,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error === "email_non_configurata" ? "Email non configurata: mancano BREVO_API_KEY o BREVO_SENDER_EMAIL." : "Invio email fallito." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, messageId: result.messageId, to: toEmail });
  } catch (err) {
    if (err instanceof Error && (err.message.includes("amministratori") || err.message === "Non autenticato")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin send-email]", err);
    return NextResponse.json({ error: "Errore nell'invio dell'email." }, { status: 500 });
  }
}
