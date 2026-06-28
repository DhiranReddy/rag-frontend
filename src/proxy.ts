import { NextRequest, NextResponse } from "next/server";
import { auth0 } from "./lib/auth0";

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === '/auth/login' && !searchParams.has('returnTo')) {
    const url = request.nextUrl.clone();
    url.searchParams.set('returnTo', '/dashboard');
    return NextResponse.redirect(url);
  }
  const authResponse = await auth0.middleware(request);
  return authResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
