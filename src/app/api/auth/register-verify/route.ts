import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { setSessionCookie, signToken } from "@/lib/auth";
import { verifyOtp } from "@/lib/otp";
import { sendWelcomeEmail } from "@/lib/email";
import { rateLimitOr429 } from "@/lib/rate-limit";

const Body = z.object({
  email: z.string().trim().toLowerCase().email("Inserisci un indirizzo email valido."),
  code: z.string().trim().min(6, "Il codice è di 6 cifre.").max(6, "Il codice è di 6 cifre."),
});

/**
 * POST /api/auth/register-verify — passo 2 della registrazione:
 * verifica il codice OTP (10 minuti) e crea l'account, con login immediato.
 */
export async function POST(req: NextRequest) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = Body.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const { email, code } = parsed.data;
    const limited = rateLimitOr429(req, "register-verify", email, 10, 15 * 60 * 1000);
    if (limited) return limited;

    const check = await verifyOtp(email, "register", code);
    if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });

    const payload = JSON.parse(check.row.payload ?? "{}") as {
      nome?: string;
      cognome?: string;
      passwordHash?: string;
      privacyAckAt?: string;
      privacyVersion?: string;
      parentDeclarationAt?: string;
    };
    if (!payload.nome || !payload.cognome || !payload.passwordHash) {
      return NextResponse.json({ error: "Registrazione scaduta. Ricomincia da capo." }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Esiste già un account con questa email. Prova ad accedere." }, { status: 409 });
    }

    const inserted = await db
      .insert(users)
      .values({
        nome: payload.nome,
        cognome: payload.cognome,
        email,
        passwordHash: payload.passwordHash,
        role: "user",
        privacyAckAt: payload.privacyAckAt ?? null,
        privacyVersion: payload.privacyVersion ?? null,
        parentDeclarationAt: payload.parentDeclarationAt ?? null,
      })
      .returning();
    const user = inserted[0];
    if (!user) return NextResponse.json({ error: "Registrazione non riuscita." }, { status: 500 });

    setSessionCookie(signToken(user));
    await sendWelcomeEmail(user.email, user.nome).catch((e) => console.error("[register-verify] welcome email:", e));

    return NextResponse.json(
      { user: { id: user.id, nome: user.nome, cognome: user.cognome, email: user.email, role: user.role } },
      { status: 201 },
    );
  } catch (err) {
    console.error("[register-verify]", err);
    return NextResponse.json({ error: "Errore del server. Riprova più tardi." }, { status: 500 });
  }
}
