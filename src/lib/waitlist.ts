import { and, asc, eq } from "drizzle-orm";
import { db, users, waitlist, workshops } from "@/db";
import { sendWaitlistFreedEmail } from "./email";

/**
 * Quando si libera un posto (disdetta), avvisa via email chi è in lista
 * d'attesa, in ordine di iscrizione: un avviso per ogni posto liberato.
 * Chi è avvisato passa a "avvisato" e ha la precedenza per prenotare;
 * se poi prenota, la voce diventa "convertita" (vedi /api/bookings).
 */
export async function notifyWaitlist(workshopId: number, freedSeats: number): Promise<number> {
  if (freedSeats <= 0) return 0;
  const ws = await db.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1);
  const workshop = ws[0];
  if (!workshop) return 0;

  const waiting = await db
    .select()
    .from(waitlist)
    .where(and(eq(waitlist.workshopId, workshopId), eq(waitlist.status, "in_attesa")))
    .orderBy(asc(waitlist.createdAt))
    .limit(freedSeats);
  let notified = 0;
  for (const entry of waiting) {
    if (notified >= freedSeats) break;
    const u = await db.select().from(users).where(eq(users.id, entry.userId)).limit(1);
    const user = u[0];
    if (!user) continue;
    const sent = await sendWaitlistFreedEmail(
      user.email,
      user.nome,
      workshop,
      entry.participantFirstName,
    ).catch((e) => {
      console.error("[waitlist] email avviso:", e);
      return { ok: false, error: "invio_fallito" };
    });
    if (!sent.ok && process.env.NODE_ENV === "production") {
      console.error("[waitlist] Avviso non recapitato: voce resta in_attesa.");
      continue;
    }
    await db
      .update(waitlist)
      .set({ status: "avvisato", notifiedAt: new Date().toISOString() })
      .where(and(eq(waitlist.id, entry.id), eq(waitlist.status, "in_attesa")));
    notified += 1;
  }
  return notified;
}
