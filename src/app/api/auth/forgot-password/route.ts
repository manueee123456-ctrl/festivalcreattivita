import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";
import { isEmailConfigured } from "@/lib/brevo";
import { rateLimitOr429 } from "@/lib/rate-limit";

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
    const limited = rateLimitOr429(req, "forgot-otp", email, 5, 15 * 60 * 1000);
    if (limited) return limited;
    if (!isEmailConfigured() && process.env.NODE_ENV === "production") {
      console.error("[forgot-password] Email non configurata: reset impossibile finché mancano BREVO_API_KEY/BREVO_SENDER_EMAIL.");
      return NextResponse.json(
        { error: "Le email di recupero non sono ancora attive: riprova più tardi o contatta l'assistenza." },
        { status: 503 },
      );
    }

    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (user) {
      const code = await createOtp(email, "reset");
      const sent = await sendOtpEmail(user.email, user.nome, code, "reset").catch((e) => {
        console.error("[forgot-password] email OTP:", e);
        return { ok: false, error: "invio_fallito" };
      });
      if (!sent.ok) console.error("[forgot-password] Codice OTP non recapitato (invio fallito).");
    }
    return NextResponse.json({
      message: "Se l'email è registrata, riceverai un codice di 6 cifre (valido 10 minuti).",
    });
  } catch (err) {
    console.error("[forgot-password]", err);
    return NextResponse.json({ error: "Errore del server. Riprova più tardi." }, { status: 500 });
  }
}
