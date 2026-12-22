import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { hashPassword, validatePassword } from "@/lib/auth";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";
import { isEmailConfigured } from "@/lib/brevo";
import { rateLimitOr429 } from "@/lib/rate-limit";

const Body = z.object({
  nome: z.string().trim().min(2, "Il nome è obbligatorio.").max(60),
  cognome: z.string().trim().min(2, "Il cognome è obbligatorio.").max(60),
  email: z.string().trim().toLowerCase().email("Inserisci un indirizzo email valido."),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
  parentDeclaration: z.literal(true, { errorMap: () => ({ message: "Devi dichiarare di essere genitore/responsabile o maggiorenne autorizzato." }) }),
  privacyAck: z.literal(true, { errorMap: () => ({ message: "Devi confermare di aver letto privacy e cookie policy e accettare i termini." }) }),
});

/**
 * POST /api/auth/register-request — passo 1 della registrazione:
 * valida i dati e invia un codice OTP (6 cifre, 10 minuti) via email.
 * L'account viene creato solo al passo 2 (register-verify), dopo la verifica.
 */
export async function POST(req: NextRequest) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = Body.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const { nome, cognome, email, password } = parsed.data;
    const limited = rateLimitOr429(req, "register-otp", email, 5, 15 * 60 * 1000);
    if (limited) return limited;
    if (!isEmailConfigured() && process.env.NODE_ENV === "production") {
      console.error("[register-request] Email non configurata: registrazione impossibile finché mancano BREVO_API_KEY/BREVO_SENDER_EMAIL.");
      return NextResponse.json(
        { error: "Le email di verifica non sono ancora attive: riprova più tardi o contatta l'assistenza." },
        { status: 503 },
      );
    }

    const pwError = validatePassword(password);
    if (pwError) return NextResponse.json({ error: pwError }, { status: 400 });

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Esiste già un account con questa email. Prova ad accedere." }, { status: 409 });
    }

    const now = new Date().toISOString();
    const code = await createOtp(email, "register", {
      nome,
      cognome,
      privacyAckAt: now,
      privacyVersion: "2026-12-22",
      parentDeclarationAt: now,
      passwordHash: await hashPassword(password),
    });
    const sent = await sendOtpEmail(email, nome, code, "register").catch((e) => {
      console.error("[register-request] email OTP:", e);
      return { ok: false, error: "invio_fallito" };
    });
    if (!sent.ok && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Non siamo riusciti a inviare il codice via email. Controlla l'indirizzo e riprova." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      message: "Ti abbiamo inviato un codice di verifica via email (valido 10 minuti).",
    });
  } catch (err) {
    console.error("[register-request]", err);
    return NextResponse.json({ error: "Errore del server. Riprova più tardi." }, { status: 500 });
  }
}
