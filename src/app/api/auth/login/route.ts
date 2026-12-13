import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { DUMMY_PASSWORD_HASH, setSessionCookie, signToken, verifyPassword } from "@/lib/auth";
import { rateLimitOr429 } from "@/lib/rate-limit";

const Body = z.object({
  email: z.string().trim().toLowerCase().email("Inserisci un indirizzo email valido."),
  password: z.string().min(1, "Inserisci la password."),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = Body.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const { email, password } = parsed.data;
    const limited = rateLimitOr429(req, "login", email, 10, 15 * 60 * 1000);
    if (limited) return limited;

    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    // bcrypt anche se l'utente non esiste: niente enumerazione via timing.
    const passwordOk = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!user || !passwordOk) {
      return NextResponse.json({ error: "Email o password non corretti." }, { status: 401 });
    }

    setSessionCookie(signToken(user));
    return NextResponse.json({
      user: { id: user.id, nome: user.nome, cognome: user.cognome, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Errore del server. Riprova più tardi." }, { status: 500 });
  }
}
