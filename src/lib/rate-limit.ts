import { NextResponse, type NextRequest } from "next/server";

/**
 * Rate limiting a finestra fissa, in memoria del processo.
 * Limite onesto: su Netlify/serverless ogni istanza ha la sua mappa,
 * quindi il tetto effettivo scala col numero di istanze calde. Blocca
 * comunque il brute force da un singolo client e l'email bombing OTP;
 * per un tetto globale servirebbe uno store condiviso (es. tabella Turso).
 */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "sconosciuto";
}

export type RateLimitResult = { ok: boolean; retryAfterSeconds: number };

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }
  b.count += 1;
  if (b.count > limit) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  return { ok: true, retryAfterSeconds: 0 };
}

export function tooManyRequests(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { error: "Troppi tentativi. Aspetta qualche minuto e riprova." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}

/** Scorciatoia: null se ok, risposta 429 pronta se oltre il limite. */
export function rateLimitOr429(
  req: NextRequest,
  action: string,
  identity: string,
  limit: number,
  windowMs: number,
): NextResponse | null {
  const byIp = checkRateLimit(`${action}:ip:${clientIp(req)}`, limit * 3, windowMs);
  if (!byIp.ok) return tooManyRequests(byIp.retryAfterSeconds);
  const byId = checkRateLimit(`${action}:id:${identity.toLowerCase()}`, limit, windowMs);
  if (!byId.ok) return tooManyRequests(byId.retryAfterSeconds);
  return null;
}
