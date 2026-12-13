import { NextResponse } from "next/server";
import { getSiteSettings, getThemeSettings } from "@/lib/settings";

/**
 * Dinamica: le modifiche admin devono vedersi subito, senza redeploy.
 */
export const dynamic = "force-dynamic";

/** GET /api/settings — impostazioni pubbliche del sito (testi, pausa prenotazioni, tema). */
export async function GET() {
  const site = await getSiteSettings();
  const theme = await getThemeSettings();
  return NextResponse.json({ site, theme });
}
