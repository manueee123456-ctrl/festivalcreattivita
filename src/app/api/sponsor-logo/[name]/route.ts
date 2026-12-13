import { SPONSOR_LOGO_DATA_URIS } from "@/lib/sponsor-logos-data";

/**
 * Serve i 14 loghi sponsor incorporati come binario WebP, così le data URI
 * restano lato server e NON finiscono nel bundle JS delle pagine
 * (prima /sponsor pesava 379 kB di First Load).
 */
export const dynamic = "force-static";

export function GET(_req: Request, { params }: { params: { name: string } }) {
  const name = decodeURIComponent(params.name);
  if (!/^[a-z0-9-]+\.webp$/.test(name)) {
    return new Response("Non trovato", { status: 404 });
  }
  const dataUri = SPONSOR_LOGO_DATA_URIS[`/sponsor-logos/${name}`];
  if (!dataUri) return new Response("Non trovato", { status: 404 });
  const base64 = dataUri.slice(dataUri.indexOf(",") + 1);
  const bytes = Buffer.from(base64, "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
