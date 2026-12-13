import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { hashPassword, validatePassword } from "@/lib/auth";
import { verifyOtp } from "@/lib/otp";
import { rateLimitOr429 } from "@/lib/rate-limit";

const Body = z.object({
  email: z.string().trim().toLowerCase().email("Inserisci un indirizzo email valido."),
  code: z.string().trim().min(6, "Il codice è di 6 cifre.").max(6, "Il codice è di 6 cifre."),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
});

/** Verifica il codice OTP (10 minuti) e aggiorna la password su Turso. */
export async function POST(req: NextRequest) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = Body.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const { email, code, password } = parsed.data;
    const limited = rateLimitOr429(req, "reset-otp", email, 10, 15 * 60 * 1000);
    if (limited) return limited;

    const pwError = validatePassword(password);
    if (pwError) return NextResponse.json({ error: pwError }, { status: 400 });

    const check = await verifyOtp(email, "reset", code);
    if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });

    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (!user) return NextResponse.json({ error: "Account non trovato." }, { status: 400 });

    await db
      .update(users)
      .set({ passwordHash: await hashPassword(password), tokenVersion: sql`${users.tokenVersion} + 1` })
      .where(eq(users.id, user.id));

    return NextResponse.json({ message: "Password aggiornata. Ora puoi accedere." });
  } catch (err) {
    console.error("[reset-password]", err);
    return NextResponse.json({ error: "Errore del server. Riprova più tardi." }, { status: 500 });
  }
}
