import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db, users } from "@/db";
import { requireAdmin } from "@/lib/auth";

/** GET /api/admin/users — elenco utenti registrati (senza password_hash). */
export async function GET() {
  try {
    await requireAdmin();
    const list = await db
      .select({ id: users.id, nome: users.nome, cognome: users.cognome, email: users.email, role: users.role, createdAt: users.createdAt })
      .from(users)
      .orderBy(asc(users.cognome), asc(users.nome));
    return NextResponse.json({ users: list });
  } catch (err) {
    if (err instanceof Error && (err.message.includes("amministratori") || err.message === "Non autenticato")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin users]", err);
    return NextResponse.json({ error: "Errore nel caricamento degli utenti." }, { status: 500 });
  }
}
