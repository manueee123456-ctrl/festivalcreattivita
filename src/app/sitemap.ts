import type { MetadataRoute } from "next";
import { db, workshops } from "@/db";
import { asc } from "drizzle-orm";

/**
 * Sitemap per l'indicizzazione Google (Search Console).
 * Niente analytics: solo indicizzazione.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const staticPages = [
    "",
    "/workshops",
    "/mappa",
    "/sponsor",
    "/annunci",
    "/diario",
    "/valigia",
    "/backstage",
    "/privacy",
    "/cookie",
    "/termini",
    "/login",
    "/register",
  ].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }));

  let workshopPages: MetadataRoute.Sitemap = [];
  try {
    const list = await db.select().from(workshops).orderBy(asc(workshops.dataOra));
    workshopPages = list.map((w) => ({
      url: `${base}/workshops?prenota=${w.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch {
    workshopPages = [];
  }

  return [...staticPages, ...workshopPages];
}
