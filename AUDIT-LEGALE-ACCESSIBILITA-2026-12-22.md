# Pre-launch legal / compliance / accessibility audit — 22 December 2026

**Scope:** Creattività festival website, Next.js source (`~/workspace/creattivita-festival/`), with demo/app impact noted.
**Status of the live site:** `festivalcreattivita.netlify.app` still returns Netlify 404 (credits/env vars blockers). Nothing was deployed; Netlify and credentials were not touched.
**Important:** this is general information from a code audit, **not legal advice**. Before collecting real bookings from families, have the final texts checked by a qualified Italian privacy/legal professional.

## Verdict: NO-GO for public launch with real bookings today

The technical base is good (no analytics/profiling, self-hosted fonts, consent-gated map, parent-account model, OTP, rate limits). But launch is blocked by facts only Manuel/the organizers can supply and confirm — above all **who the data controller legally is**, a **real monitored contact email**, **retention periods**, the **example programme** (sponsor logos and film licence confirmed by Manuel 22/12/2026), and **replacing or labelling the example programme**. Code fixes below were applied and verified; the remaining items are decisions/data, not code.

---

## 1. Privacy, terms, cookie notice vs. what the site actually collects

### What the site actually collects (verified in code)
- Parent account: name, surname, email, bcrypt password hash, role, token version (`src/db/schema.ts` users).
- OTP codes (hash only, 10 min) for registration/reset; registration payload temporarily holds name/surname/password hash.
- Bookings/waitlist: participant name, surname, age (menu 10–14 only, enforced server-side), optional “extra info” (may be health data, e.g. allergies), booking code/QR, group code, check-in timestamp.
- Hype vote (“mi piace/entusiasta”) linked to account; staff roles; Staff Radio messages (staff only); announcements author.
- Technical: session cookie (HTTP-only, 7 days), localStorage preferences (theme, no-animation, diary, suitcase checklist, backstage progress, promo/support dismissal, radio last-seen, cookie choice), IP used in-memory for rate limiting, hosting logs.
- Processors/third parties: Netlify (hosting), Turso (database), Brevo (transactional email), OpenStreetMap tiles **only after consent**, Google only for indexing/Search Console meta (no Analytics), Google Maps only if the user clicks “Indicazioni stradali”.
- Diary/suitcase/backstage stay on-device; music is local MP3, no autoplay; QR generated locally.

### Cookie banner: needed where your customers are?
**Yes — keep it.** Your audience is in Italy/EU. Under the Garante cookie guidelines of 10 June 2021 (in force 10 Jan 2022) and art. 122 of the Italian Privacy Code (ePrivacy), non-technical third-party functionality (the OpenStreetMap map) needs prior consent; purely technical cookies/storage do not. The banner already had X = refusal, equal Accept/Reject, granular off-by-default, 6-month memory, footer “Preferenze cookie”, no scroll consent/cookie wall, map blocked before consent.
**Fixed in this audit:** visible text now says closing with the X continues without third-party functionality; “Personalizza” now has the same visual weight as Accetta/Rifiuta; label aligned to “Preferenze cookie”; Esc = refusal and focus moves to the banner heading; revoking consent now unmounts the Leaflet map.
Sources: Garante guidelines https://www.garanteprivacy.it/home/docweb/-/docweb-display/print/9677876 · Privacy Code (art. 2-quinquies: digital consent from 14 in Italy; art. 122 cookies) https://www.normattiva.it/eli/id/2003/07/29/003G0218/CONSOLIDATED/20261110

### Privacy policy gaps found and fixed
The policy omitted real processing: check-in/QR timestamp, hype votes, staff roles/radio, IP/rate-limit and hosting logs, correspondence, external links, staff camera (no recording), and misqualified OpenStreetMap as a processor. All added; OSM now correctly described as autonomous controller for tile data.
**Still placeholders `[Da completare]` (blockers):** controller legal name/form/seat/CF-P.IVA; real monitored privacy email; DPO/referente; roles of Scuola/Istituto/Comune (joint controllers?); who exactly accesses bookings/allergy info; photo/video and parental releases; retention periods per category; Netlify/Turso/Brevo regions, DPAs, extra-EU transfers, and **Brevo open/click tracking must be verified and disabled** for family email.
Aggravating factor: `info@creattivita-miramare.it` is already shown publicly (support banner, sponsor page, settings default) while the privacy page itself says to verify it exists. Verify the mailbox or replace it everywhere before launch. Footer still has no legal identity/seat/contact.

### Terms of service: was missing — created
There was **no terms page at all**. Created `/termini` (linked in footer + sitemap, accepted at registration and referenced at booking): free entry/bookings, no sales/payments/refunds, parent account, max 3 participants aged 10–14, limited seats, personal non-transferable single-use QR, **waitlist gives no seat reservation (first to book after the email wins)**, one active booking per account per workshop, free cancellation until check-in, programme changes/cancellation, behaviour/safety, photo/video placeholder, account misuse, content/trademarks, example-programme caveat. Placeholders remain for organizer identity/contact, supervision/handover of minors, liability/insurance, photo releases.

## 2. Forms: purpose and consent
- **Registration (popup + page):** purpose stated; parent declaration + privacy/terms acknowledgement checkboxes. Wording fixed: account/booking processing basis is contract (art. 6.1.b), so the checkbox no longer falsely says “I consent to processing”; it confirms reading privacy/cookie and accepting terms. **Now recorded:** server requires both declarations (`parentDeclaration`, `privacyAck` literal true) and stores `privacy_ack_at`, `privacy_version`, `parent_declaration_at` (migration `drizzle/0004_consent_records.sql` — **must be applied to the real Turso DB before deploy**).
- **Booking/waitlist popup:** purpose line added (name/surname/age only for this free booking, seats, QR), terms/privacy links, required-fields legend. **Health data:** explicit-consent checkbox now appears when “extra info” is written, enforced client- and server-side (`healthConsent`), timestamp stored (`health_consent_at`). **Extra info removed from the confirmation email** (minimisation).
- **Minors:** Italy digital-consent age is 14; parent-account model is correct and stricter. Residual wording issue: “o un maggiorenne autorizzato” — for health/photo consent only whoever holds parental responsibility counts; organizers should confirm the exact rule and supervision/handover arrangements.
- **Login/OTP/reset:** purpose clear, security basis; no consent needed. **Diary:** added shared-device warning. **Admin single email:** added “service communications only, no marketing without separate consent, no minors' health data” warning. **External image/logo URLs in admin:** now restricted to local paths only (rights + consent + CSP).
- **Not implemented (residual):** retention/purge jobs (cancelled bookings, OTP payloads, radio, hype kept indefinitely), self-service account deletion (rights via contact email only — needs a real monitored contact), admin email send log, structured allergy fields instead of free text.

## 3. Accessibility (WCAG 2.2 AA target)
Base was good (labels almost everywhere, focus-visible, dialog focus traps, reduced motion, zoom free, `lang="it"`, 44–48px targets). **Fixed:**
- Dark-mode invisible text (hardcoded ink on dark surfaces, 1.01:1) → theme tokens/full-strength backgrounds.
- Registration consent checkbox had no accessible name (animated custom control) → native checkbox.
- No skip link → “Salta al contenuto” + `main#contenuto`.
- Form errors not announced → `role="alert"` on auth/admin/radio/backstage error boxes.
- Shake animation remounted forms and destroyed focus → key-removal in booking/auth/login/register.
- Cookie banner keyboard: Esc, focus to heading (see §1).
- Contrast: muted text /60–/65 → /70 (≥5.1:1); red-700 on dark → danger token; map pins (ink on coral 4.79:1, darker teal), marker titles, `role="region"` instead of `application`; input borders 1.47:1 → ≥3:1 light and dark; placeholder contrast defined.
- Toast close button was invisible/tiny → visible ×, 44×44px.
- Alt text: all images have alt; logo decorative beside text name (correct), sponsor logos `alt="Logo {name}"` (redundant with adjacent name — minor), QR alt includes code.
**Residual:** no live screen-reader/keyboard test was possible here; error-to-field association (`aria-describedby`/`aria-invalid`) still partial; dialog background `inert` not implemented; admin colour editor has no contrast guardrail; some small targets/link wording minor issues. Do a keyboard-only + screen-reader pass before launch.

## 4. Image / font / music rights
- **Sponsor/patronage logos (HIGH):** 14 logos from the old site, seed labelled “di esempio” but shown as real supporters/patrons (Comune, Confartigianato, Istituto…). No authorization file in repo. **Before launch:** written 2027 confirmation per subject (exact name, patronage vs sponsor vs partner vs organizer, logo use, described role) or remove name/logo. Sponsor page wording softened to “elenco in aggiornamento… confermati dagli organizzatori”, but that does **not** substitute for permission.
- **Music Mixkit (MEDIUM):** credits present; licence allows free commercial web use, but per-track source URLs/evidence are missing (category pages only), standalone downloadable MP3 playlist is a grey area, and **live public performance at the festival is not clearly covered** (check SIAE/organizers). Save per-track licence evidence; get written confirmation or replace.
- **FDC logo (MEDIUM):** AI-generated provenance not documented in repo; use is likely permitted but exclusivity/copyright strength is weak. Document tool/date/account/prompt/edits; human vector redraw + rights assignment before merch/trademark/mass print. Old boy logo remains archived in `logo/` — keep out of public distribution.
- **Film “Solo cose belle” (HIGH):** public screening announced without distribution licence evidence. Obtain written licence or change to “film in definizione”/remove booking.
- **OK:** no stock photos; SVG decorations in-house; Anton/Archivo SIL OFL 1.1 self-hosted (Fredoka/Nunito no longer loaded); Lucide ISC/Feather MIT; Leaflet BSD-2; OSM attribution improved to “© OpenStreetMap contributors”. Added `THIRD_PARTY_NOTICES.md`.

## 5. Claims
- No reviews, testimonials, ratings, prices, or “best/first/only” claims found. Good.
- **Example programme presented as real (HIGH):** seed workshops are “di esempio” in code but shown/bookable as the 2027 programme with precise times/seats. Fixed partially: workshops page now says programme is being updated and may change until official confirmation; home “Posti gratuiti” no longer counts cinema/flash-mob capacity (now “Posti laboratorio gratuiti”). **Before public launch:** replace seed with confirmed programme or run “programme in confirmation” mode with bookings/statistics off.
- Dates 2–4 Sept 2027 (Thu/Fri/Sat, correct), venues, organizers, free entry are stated as definitive everywhere: confirm formally or label “date previste/in attesa di conferma”. “Gratuito/aperto a tutti” should keep the precision now in Terms (bookings reserved to 10–14 via parent, limited seats).
- Softened: “Ogni ragazzo esce con…” universal promise; backstage fictional staff-meetup invitation to minors removed. Walking times (~7/15/17 min) are labelled approximate — validate on site; Rimini Terme is a reference point, not a venue. Poster/press texts still promise “Tecnologia” and a working QR/URL — do not print/share until site, programme and film rights are confirmed.

## 6. Refunds and contact (commerce)
**Nothing is sold**: no payments, prices, cart, checkout, Stripe/PayPal anywhere. Entry and bookings are free, so **no refund/withdrawal policy applies**; Terms now say this explicitly and cover free cancellation until check-in. Sponsor contributions, if money moves offline, need an identified recipient and receipts/invoicing outside the site — do not promise tax deductions unverified.
**Contact is a blocker:** only an unverified email and an empty phone default, while some workshops can be “phone only” — a dead end. Publish a real monitored email (and phone if phone-only booking is used) in footer/terms/privacy before launch.

## Verification performed
- `tsc --noEmit` clean; local SQLite migrate (incl. new 0004) + seed OK; `next build` OK including `/termini`.
- Smoke: `/`, `/privacy`, `/cookie`, `/termini`, `/workshops`, `/sponsor`, `/login`, `/register` = 200; unknown route = true 404; registration without declarations rejected with clear error.
- Contrast ratios computed scripted (WCAG relative luminance).
- Cleaned `node_modules`, `.next`, test DB after verification (see final report).

## Demo and apps impact
Changes are material (terms, health consent, consent recording, a11y). Demo artifact alignment and app rebuild were **not** completed in this session (artifact edit tool unavailable here); parent should align demo `creattivita-festival` and rebuild apps identical to site, including migration 0004 on real Turso before any deploy. Do not launch the demo/apps as “the real site” until aligned.

## Launch checklist (go/no-go)
**Must fix/decide before real bookings:**
1. Controller identity, seat, CF/P.IVA, roles of Scuola/Istituto/Comune; real monitored privacy/contact email (+ phone if phone-only).
2. Retention periods + purge procedure; Brevo tracking off + DPAs/regions (Netlify/Turso/Brevo).
3. Minor supervision/handover, liability/insurance. (No photos: Manuel 22/12/2026.)
4. Sponsor logos confirmed and film licence held (Manuel 22/12/2026) — keep evidence on file.
5. Confirmed programme/dates/venues or “in confirmation” mode with bookings off; remove seed data from production DB.
6. Mixkit per-track evidence + live-performance check; FDC logo provenance file.
7. Apply migrations 0003, 0004 and 0005 (drops hype/radio_messages) to real Turso; Netlify credits + 5 env vars + MP3 upload; then smoke home/sponsor/login/OTP/booking.
8. Keyboard + screen-reader pass; align demo/apps; legal professional review of final texts.


---

## Addendum 22/12/2026 — Manuel decisions implemented (same day)

Manuel decided: tracking/data only for bookings (names etc. in Turso), no Brevo tracking, organizers control practically nothing beyond bookings, **no photos**, **sponsor logos confirmed**, **film licence held**, and then: **"Togli quelle funzioni"** — remove the non-booking functions rather than merely declaring bookings in privacy.

Implemented in source:
- **Removed hype** (UI on workshop list/cards, `/api/workshops/[id]/hype`, `hype` table from schema), **diary** (`/diario`), **suitcase** (`/valigia` + lib), **backstage** (`/backstage` + lib), **Staff Radio** (`/radio`, `/api/radio`, `radio_messages` table, navbar badge/polling, middleware route, helper login redirect), **promo strip** promoting diary/backstage, dead LikeButton local-storage code, and all nav/footer/home/sitemap/robots references. Migration `drizzle/0005_drop_non_booking_features.sql` drops `hype` and `radio_messages` on the real Turso DB.
- Announcements no longer store author id; public API returns content fields only.
- Privacy/cookie/terms updated truthfully: personal data essentially account + bookings/waitlist in Turso (plus OTP, check-in timestamp, staff roles, technical IP/hosting logs and correspondence, all declared); no analytics/profiling/tracking; Brevo open/click tracking declared disabled per organizers' decision (**Manuel must ensure the Brevo account setting is actually off**); no photos collected/published by the site; sponsor logos shown with authorization confirmed by Manuel 22/12/2026; film public-screening licence held per Manuel 22/12/2026.
- Blockers closed by Manuel's confirmations: photo policy/releases, sponsor logo authorization, film licence. Remaining go/no-go: controller identity/contact, retention/purge, processor DPAs/regions + Brevo tracking setting verified off in account, minor supervision/insurance, confirmed programme vs example seed, music/FDC-logo evidence, migrations 0003+0004+0005 on Turso, Netlify credits/env/MP3s, keyboard/screen-reader pass, demo/app alignment, legal review.
