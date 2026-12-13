import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, users, STAFF_ROLES, type Role, type User } from "@/db";

export const COOKIE_NAME = "creattivita_token";
const JWT_EXPIRES_IN = "7d";

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET mancante: impostala nelle variabili d'ambiente (mai in codice).");
  if (secret.length < 32) throw new Error("JWT_SECRET troppo corta: servono almeno 32 caratteri casuali.");
  return secret;
}

/** Hash fittizio per pareggiare i tempi di login quando l'email non esiste. */
export const DUMMY_PASSWORD_HASH =
  "$2a$12$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export type SessionPayload = { sub: number; email: string; role: Role; tv: number };

export function signToken(user: Pick<User, "id" | "email" | "role" | "tokenVersion">): string {
  const payload: SessionPayload = { sub: user.id, email: user.email, role: user.role as Role, tv: user.tokenVersion ?? 0 };
  return jwt.sign(payload, jwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, jwtSecret(), { algorithms: ["HS256"] }) as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Imposta il cookie HTTP-only di sessione (chiamata dopo login/registrazione). */
export function setSessionCookie(token: string) {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE_NAME);
}

/** Utente della sessione corrente, oppure null se non autenticato. */
export async function getCurrentUser(): Promise<User | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const rows = await db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
  const user = rows[0];
  if (!user) return null;
  // Sessione invalidata da un reset password successivo all'emissione.
  if ((payload.tv ?? 0) !== user.tokenVersion) return null;
  return user;
}

/** Come getCurrentUser(), ma lancia un errore se non c'è sessione. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autenticato");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("Accesso riservato agli amministratori");
  return user;
}

/** Staff del festival: admin, controllore QR o helper (es. per Staff Radio). */
export async function requireStaff(): Promise<User> {
  const user = await requireUser();
  if (!(STAFF_ROLES as readonly string[]).includes(user.role)) {
    throw new Error("Accesso riservato allo staff del festival");
  }
  return user;
}

/** Chi può gestire gli accessi: admin e controllori QR. */
export async function requireController(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin" && user.role !== "controllore") {
    throw new Error("Accesso riservato a amministratori e controllori");
  }
  return user;
}

/** Validazione password: minimo 8 caratteri, almeno una maiuscola, un numero e un carattere speciale. */
export function validatePassword(password: string): string | null {
  if (password.length < 8) return "La password deve avere almeno 8 caratteri.";
  if (!/[A-Z]/.test(password)) return "La password deve contenere almeno una lettera maiuscola.";
  if (!/[0-9]/.test(password)) return "La password deve contenere almeno un numero.";
  if (!/[^A-Za-z0-9]/.test(password)) return "La password deve contenere almeno un carattere speciale.";
  return null;
}
