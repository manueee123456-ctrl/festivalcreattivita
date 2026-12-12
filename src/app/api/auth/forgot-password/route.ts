import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";

const Body = z.object({
  email: z.string().trim().toLowerCase().email("Inserisci un indirizzo email valido."),
});

/**
 * Flusso "password dimenticata" con codice OTP (6 cifre, 10 minuti):
 * genera il codice, lo salva (solo hash) e lo invia via Brevo.
 * Per non rivelare se un'email è registrata, la risposta è identica in ogni caso.
 */
export async function POST(req: NextRequest) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = Body.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Inserisci un indirizzo email valido." }, { status: 400 });
    }
    const { email } = parsed.data;

    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (user) {
      const code = await createOtp(email, "reset");
      await sendOtpEmail(user.email, user.nome, code, "reset").catch((e) =>
        console.error("[forgot-password] email OTP:", e),
      );
    }
    return NextResponse.json({
      message: "Se l'email è registrata, riceverai un codice di 6 cifre (valido 10 minuti).",
    });
  } catch (err) {
    console.error("[forgot-password]", err);
    return NextResponse.json({ error: "Errore del server. Riprova più tardi." }, { status: 500 });
  }
}
