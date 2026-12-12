import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db, announcements } from "@/db";

/** GET /api/announcements — bacheca pubblica, dal più recente. */
export async function GET() {
  const list = await db.select().from(announcements).orderBy(desc(announcements.createdAt)).limit(20);
  return NextResponse.json({ announcements: list });
}
