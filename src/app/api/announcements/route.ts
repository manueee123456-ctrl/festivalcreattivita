import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db, announcements } from "@/db";

/**
 * Dinamica: le modifiche admin devono vedersi subito, senza redeploy.
 */
export const dynamic = "force-dynamic";

/** GET /api/announcements — bacheca pubblica, dal più recente. */
export async function GET() {
  const list = await db.select({ id: announcements.id, titolo: announcements.titolo, testo: announcements.testo, badge: announcements.badge, imageUrl: announcements.imageUrl, createdAt: announcements.createdAt }).from(announcements).orderBy(desc(announcements.createdAt)).limit(20);
  return NextResponse.json({ announcements: list });
}
