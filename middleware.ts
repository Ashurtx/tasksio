import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET missing in edge runtime");
  return new TextEncoder().encode(s);
}

const PUBLIC_PREFIXES = [
  "/login",
  "/setup",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/bootstrap-owner",
  "/_next",
  "/favicon.ico",
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const token = req.cookies.get("tasksio_session")?.value;
  if (!token) return redirect(req);

  try {
    await jwtVerify(token, getSecret(), { issuer: "tasksio" });
    return NextResponse.next();
  } catch {
    return redirect(req);
  }
}

function redirect(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("from", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};