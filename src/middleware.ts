import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "chessforge_session";

const PROTECTED_PREFIXES = [
  "/openings",
  "/tactics",
  "/chesscom",
  "/vision",
  "/play",
  "/analysis",
  "/stats",
  "/account",
  "/admin",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isProtectedPath(pathname)) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token || token.length < 16) {
      const loginUrl = new URL("/auth", request.url);
      loginUrl.searchParams.set("mode", "login");
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/openings/:path*",
    "/tactics/:path*",
    "/chesscom/:path*",
    "/vision/:path*",
    "/play/:path*",
    "/analysis/:path*",
    "/stats/:path*",
    "/account/:path*",
    "/admin/:path*",
  ],
};
