import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  clearSessionCookies,
  REFRESH_COOKIE,
  writeSessionCookies,
} from "@/lib/auth/cookies";
import { homeFor } from "@/lib/auth/routes";
import { refreshSession, type IssuedTokens } from "@/lib/auth/session";
import { verifyAccessToken, type Session } from "@/lib/auth/tokens";

function route(request: NextRequest, session: Session | null) {
  const { pathname } = request.nextUrl;
  const isNavigation = request.method === "GET" || request.method === "HEAD";

  if (isNavigation && pathname !== "/login") {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL(homeFor(session.role), request.url));
    }
  }

  return NextResponse.next({ request: { headers: request.headers } });
}

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  let session = accessToken ? await verifyAccessToken(accessToken) : null;
  let issued: IssuedTokens | null = null;

  if (!session && refreshToken) {
    issued = await refreshSession(refreshToken);
    if (issued) {
      session = issued.session;
      request.cookies.set(ACCESS_COOKIE, issued.accessToken);
      if (issued.refreshToken) {
        request.cookies.set(REFRESH_COOKIE, issued.refreshToken);
      }
    }
  }

  const response = route(request, session);
  if (issued) writeSessionCookies(response.cookies, issued);
  else if (!session && refreshToken) clearSessionCookies(response.cookies);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
