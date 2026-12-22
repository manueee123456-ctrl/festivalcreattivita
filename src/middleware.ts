import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Nome cookie duplicato qui di proposito: il middleware (edge) non può
// importare src/lib/auth, che a sua volta importa il DB Turso.
// La verifica JWT qui usa `jose` (WebCrypto): `jsonwebtoken` non funziona
// nel runtime Edge del middleware.
const COOKIE_NAME = "creattivita_token";

type Role = "user" | "admin" | "controllore" | "helper";
const CONTROLLERS: Role[] = ["admin", "controllore"];

/**
 * Protezione lato edge:
 * - /admin richiede una sessione con role === "admin";
 * - /controllore richiede admin o controllore;
 * - /mie-prenotazioni richiede una sessione qualsiasi.
 * La verifica del ruolo nelle pagine/API resta affidata a requireAdmin() /
 * requireStaff() / requireController() lato server, perché il middleware
 * non accede al DB.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;

  const isAdminRoute = pathname.startsWith("/admin");
  const isControllerRoute = pathname.startsWith("/controllore");
  const isProtectedRoute =
    isAdminRoute || isControllerRoute || pathname.startsWith("/mie-prenotazioni");

  if (!isProtectedRoute) return NextResponse.next();

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    const role = (payload as { role?: Role }).role;
    if (isAdminRoute && role !== "admin") {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
    if (isControllerRoute && !(role && CONTROLLERS.includes(role))) {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    const res = NextResponse.redirect(url);
    res.cookies.delete(COOKIE_NAME);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/controllore/:path*", "/mie-prenotazioni/:path*"],
};
