import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_EXP_COOKIE,
  ACCESS_TOKEN_MAX_AGE_SECONDS,
  ACCESS_TOKEN_RENEW_THRESHOLD_SECONDS,
} from "@/lib/constants";
import { env } from "@/lib/env";

const toNotFound = () => new NextResponse("Not Found", { status: 404 });

const isValidToken = (token: string | null | undefined) => token === env.appAccessToken;

const getCookieTokenIfValid = (request: NextRequest): string | null => {
  const cookieToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!isValidToken(cookieToken)) {
    return null;
  }
  const expiresRaw = request.cookies.get(ACCESS_TOKEN_EXP_COOKIE)?.value;
  const expiresAt = expiresRaw ? Number(expiresRaw) : 0;
  const now = Math.floor(Date.now() / 1000);
  if (!expiresAt || expiresAt <= now) {
    return null;
  }
  return cookieToken ?? null;
};

const setAuthCookies = (response: NextResponse, token: string) => {
  const expiresAt = Math.floor(Date.now() / 1000) + ACCESS_TOKEN_MAX_AGE_SECONDS;
  const options = {
    httpOnly: true as const,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS,
  };
  response.cookies.set(ACCESS_TOKEN_COOKIE, token, options);
  response.cookies.set(ACCESS_TOKEN_EXP_COOKIE, String(expiresAt), options);
};

const shouldBypass = (pathname: string) =>
  pathname.startsWith("/_next/") ||
  pathname.startsWith("/favicon") ||
  pathname.startsWith("/robots.txt") ||
  pathname.startsWith("/sitemap.xml") ||
  pathname.startsWith("/skills/");

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (shouldBypass(pathname)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    if (pathname === "/api/health") {
      return NextResponse.next();
    }
    const auth = request.headers.get("authorization");
    const headerToken = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!isValidToken(headerToken) && !getCookieTokenIfValid(request)) {
      return toNotFound();
    }
    return NextResponse.next();
  }

  const queryToken = searchParams.get("access_token");
  if (isValidToken(queryToken)) {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.searchParams.delete("access_token");
    const redirectResponse = NextResponse.redirect(cleanUrl);
    setAuthCookies(redirectResponse, queryToken as string);
    return redirectResponse;
  }

  const cookieToken = getCookieTokenIfValid(request);
  if (!cookieToken) {
    return toNotFound();
  }
  const expiresAt = Number(request.cookies.get(ACCESS_TOKEN_EXP_COOKIE)?.value ?? "0");
  const now = Math.floor(Date.now() / 1000);

  if (expiresAt - now <= ACCESS_TOKEN_RENEW_THRESHOLD_SECONDS) {
    const response = NextResponse.next();
    setAuthCookies(response, cookieToken as string);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
