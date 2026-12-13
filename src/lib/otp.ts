import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { sql } from "drizzle-orm";
import { and, desc, eq } from "drizzle-orm";
import { db, otpCodes } from "@/db";

/** Validità del codice OTP: 10 minuti (registrazione e reset password). */
export const OTP_VALIDITY_MS = 10 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

export type OtpPurpose = "register" | "reset";

function hashCode(code: string, email: string, purpose: OtpPurpose): string {
  // HMAC con JWT_SECRET come pepper: un dump del DB non basta più a
  // ricavare il codice a 6 cifre per forza bruta.
  const pepper = process.env.JWT_SECRET ?? "";
  return createHmac("sha256", pepper).update(`${purpose}:${email}:${code}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

function makeCode(): string {
  // 6 cifre, con zeri iniziali ammessi (es. "042917").
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/**
 * Crea un nuovo codice OTP per email+scopo: invalida quelli precedenti
 * ancora validi e restituisce il codice in chiaro (da inviare via email).
 * Nel DB si salva solo l'hash del codice.
 */
export async function createOtp(
  email: string,
  purpose: OtpPurpose,
  payload?: Record<string, unknown>,
): Promise<string> {
  const normalized = email.trim().toLowerCase();
  // Invalida i codici precedenti non ancora usati per stessa email+scopo.
  await db
    .update(otpCodes)
    .set({ used: true })
    .where(
      and(
        eq(otpCodes.email, normalized),
        eq(otpCodes.purpose, purpose),
        eq(otpCodes.used, false),
      ),
    );
  const code = makeCode();
  await db.insert(otpCodes).values({
    email: normalized,
    purpose,
    codeHash: hashCode(code, normalized, purpose),
    payload: payload ? JSON.stringify(payload) : null,
    expiresAt: new Date(Date.now() + OTP_VALIDITY_MS).toISOString(),
    attempts: 0,
    used: false,
  });
  return code;
}

export type OtpCheck =
  | { ok: true; row: typeof otpCodes.$inferSelect }
  | { ok: false; error: string };

/**
 * Verifica un codice OTP: controlla esistenza, scadenza, tentativi e uso.
 * Ogni tentativo sbagliato incrementa il contatore; dopo 5 tentativi il
 * codice viene invalidato. In caso di successo il codice viene marcato usato.
 */
export async function verifyOtp(
  email: string,
  purpose: OtpPurpose,
  code: string,
): Promise<OtpCheck> {
  const normalized = email.trim().toLowerCase();
  const clean = code.trim();
  if (!/^\d{6}$/.test(clean)) {
    return { ok: false, error: "Il codice deve essere di 6 cifre." };
  }
  const rows = await db
    .select()
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.email, normalized),
        eq(otpCodes.purpose, purpose),
        eq(otpCodes.used, false),
      ),
    )
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);
  const row = rows[0];
  if (!row) {
    return { ok: false, error: "Codice non valido o scaduto. Richiedine uno nuovo." };
  }
  if (new Date(row.expiresAt).getTime() < Date.now()) {
    await db.update(otpCodes).set({ used: true }).where(eq(otpCodes.id, row.id));
    return { ok: false, error: "Il codice è scaduto (validità 10 minuti). Richiedine uno nuovo." };
  }
  if (row.attempts >= OTP_MAX_ATTEMPTS) {
    await db.update(otpCodes).set({ used: true }).where(eq(otpCodes.id, row.id));
    return { ok: false, error: "Troppi tentativi sbagliati. Richiedi un nuovo codice." };
  }
  if (!safeEqual(hashCode(clean, normalized, purpose), row.codeHash)) {
    await db
      .update(otpCodes)
      .set({ attempts: sql`${otpCodes.attempts} + 1` })
      .where(eq(otpCodes.id, row.id));
    return { ok: false, error: "Codice errato. Controlla l'email e riprova." };
  }
  await db.update(otpCodes).set({ used: true }).where(eq(otpCodes.id, row.id));
  return { ok: true, row };
}
