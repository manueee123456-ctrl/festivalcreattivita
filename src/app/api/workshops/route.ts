import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { z } from "zod";
import { db, workshops } from "@/db";
import { requireAdmin } from "@/lib/auth";

const WorkshopBody = z.object({
  titolo: z.string().trim().min(3, "Il titolo è obbligatorio.").max(160),
  descrizione: z.string().trim().max(3000).default(""),
  categoria: z.string().trim().min(2, "La categoria è obbligatoria."),
  luogo: z.string().trim().min(2, "Il luogo è obbligatorio."),
  dataOra: z.string().min(10, "Data e ora obbligatorie.").refine((v) => !Number.isNaN(Date.parse(v)), { message: "Data e ora non valide." }),
  postiTotali: z.number().int().min(1, "I posti totali devono essere almeno 1."),
  postiDisponibili: z.number().int().min(0).optional(),
  /** Se true, la prenotazione online è disattivata: solo telefono (opzione admin). */
  phoneOnly: z.boolean().optional(),
}).refine((d) => d.postiDisponibili === undefined || d.postiDisponibili <= d.postiTotali, {
  message: "I posti disponibili non possono superare i posti totali.",
});

/**
 * GET /api/workshops?giorno=2027-09-02&categoria=Cucina&luogo=Parco%20Spina%20Verde
 * Elenco pubblico, ordinato per data. Filtri opzionali per giorno, categoria, luogo.
 */
export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams;
    const giorno = q.get("giorno"); // YYYY-MM-DD
    const categoria = q.get("categoria");
    const luogo = q.get("luogo");

    const conditions = [];
    if (giorno && !/^\d{4}-\d{2}-\d{2}$/.test(giorno)) {
      return NextResponse.json({ error: "Parametro giorno non valido (YYYY-MM-DD)." }, { status: 400 });
    }
    if (giorno) {
      conditions.push(
        and(gte(workshops.dataOra, `${giorno}T00:00:00`), lte(workshops.dataOra, `${giorno}T23:59:59.999`)),
      );
    }
    if (categoria) conditions.push(eq(workshops.categoria, categoria));
    if (luogo) conditions.push(eq(workshops.luogo, luogo));

    const list = await db
      .select()
      .from(workshops)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(asc(workshops.dataOra));
    return NextResponse.json({ workshops: list });
  } catch (err) {
    console.error("[workshops GET]", err);
    return NextResponse.json({ error: "Errore nel caricamento dei laboratori." }, { status: 500 });
  }
}

/** POST /api/workshops — solo admin: crea un laboratorio/evento. */
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const json = await req.json().catch(() => null);
    const parsed = WorkshopBody.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const d = parsed.data;
    const inserted = await db
      .insert(workshops)
      .values({
        ...d,
        postiDisponibili: d.postiDisponibili ?? d.postiTotali,
      })
      .returning();
    return NextResponse.json({ workshop: inserted[0] }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    if (err instanceof Error && err.message === "Non autenticato") {
      return NextResponse.json({ error: "Devi accedere." }, { status: 401 });
    }
    console.error("[workshops POST]", err);
    return NextResponse.json({ error: "Errore nella creazione del laboratorio." }, { status: 500 });
  }
}
