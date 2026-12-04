import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
export async function proxy(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    secureCookie: request.nextUrl.protocol === "https:",
  });
  const path = request.nextUrl.pathname;
  const loggedIn = Boolean(token?.uid);
  const protectedPath =
    path.startsWith("/dashboard") ||
    path.startsWith("/admin") ||
    path.startsWith("/staff") ||
    path === "/saved" ||
    path === "/report";
  if (!loggedIn && protectedPath) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", path + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (loggedIn && (path === "/login" || path === "/register"))
    return NextResponse.redirect(new URL("/dashboard", request.url));
  if (loggedIn && path.startsWith("/admin") && token?.role !== "ADMIN")
    return NextResponse.redirect(new URL("/forbidden", request.url));
  if (
    loggedIn &&
    path.startsWith("/staff") &&
    !["ADMIN", "STAFF"].includes(String(token?.role))
  )
    return NextResponse.redirect(new URL("/forbidden", request.url));
  return NextResponse.next();
}
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/staff/:path*",
    "/login",
    "/register",
    "/saved",
    "/report",
  ],
};
