import { NextRequest, NextResponse } from "next/server";
import { count, eq } from "drizzle-orm";
import { z } from "zod";
import { db, ROLES, users, type Role } from "@/db";
import { requireAdmin } from "@/lib/auth";

const Body = z.object({
  role: z.enum(ROLES),
});

function idFrom(req: NextRequest): number | null {
  // .../api/admin/users/:id/role
  const parts = req.nextUrl.pathname.split("/");
  const n = Number(parts[parts.length - 2]);
  return Number.isInteger(n) ? n : null;
}

/**
 * PUT /api/admin/users/:id/role — cambia il ruolo di un utente
 * (admin / controllore / helper / user). Solo admin.
 * Sicurezze: non si può cambiare il proprio ruolo e non si può togliere
 * il ruolo admin all'ultimo admin rimasto.
 */
export async function PUT(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Ruolo non valido." }, { status: 400 });
    const newRole: Role = parsed.data.role;

    if (id === admin.id) {
      return NextResponse.json({ error: "Non puoi cambiare il tuo ruolo." }, { status: 400 });
    }
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    const target = rows[0];
    if (!target) return NextResponse.json({ error: "Utente non trovato." }, { status: 404 });

    if (target.role === "admin" && newRole !== "admin") {
      const [admins] = await db.select({ n: count() }).from(users).where(eq(users.role, "admin"));
      if (Number(admins?.n ?? 0) <= 1) {
        return NextResponse.json({ error: "Non puoi togliere il ruolo admin all'ultimo amministratore." }, { status: 400 });
      }
    }

    const updated = await db
      .update(users)
      .set({ role: newRole })
      .where(eq(users.id, id))
      .returning({ id: users.id, nome: users.nome, cognome: users.cognome, email: users.email, role: users.role });
    return NextResponse.json({ user: updated[0] });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin role PUT]", err);
    return NextResponse.json({ error: "Errore nel cambio di ruolo." }, { status: 500 });
  }
}
