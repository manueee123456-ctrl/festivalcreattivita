import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db, sponsors } from "@/db";

/** GET /api/sponsors — elenco pubblico di sponsor e patrocini. */
export async function GET() {
  const list = await db.select().from(sponsors).orderBy(asc(sponsors.ordine), asc(sponsors.nome));
  return NextResponse.json({ sponsors: list });
}
