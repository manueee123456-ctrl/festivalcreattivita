import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { hashPassword, validatePassword } from "@/lib/auth";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";

const Body = z.object({
  nome: z.string().trim().min(2, "Il nome è obbligatorio."),
  cognome: z.string().trim().min(2, "Il cognome è obbligatorio."),
  email: z.string().trim().toLowerCase().email("Inserisci un indirizzo email valido."),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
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

    const pwError = validatePassword(password);
    if (pwError) return NextResponse.json({ error: pwError }, { status: 400 });

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Esiste già un account con questa email. Prova ad accedere." }, { status: 409 });
    }

    const code = await createOtp(email, "register", {
      nome,
      cognome,
      passwordHash: await hashPassword(password),
    });
    await sendOtpEmail(email, nome, code, "register").catch((e) =>
      console.error("[register-request] email OTP:", e),
    );

    return NextResponse.json({
      message: "Ti abbiamo inviato un codice di verifica via email (valido 10 minuti).",
    });
  } catch (err) {
    console.error("[register-request]", err);
    return NextResponse.json({ error: "Errore del server. Riprova più tardi." }, { status: 500 });
  }
}
