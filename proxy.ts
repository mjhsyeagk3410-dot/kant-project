import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

function sign(value: string) {
  return createHmac("sha256", process.env.SESSION_SECRET!)
    .update(value)
    .digest("base64url");
}

function readSession(value: string | undefined) {
  if (!value) return null;
  const [userId, role, expires, signature] = value.split(".");
  if (!userId || !role || !expires || !signature) return null;

  const expacted = sign(`${userId}.${role}.${expires}`);
  if (
    signature.length !== expacted.length ||
    !timingSafeEqual(Buffer.from(signature), Buffer.from(expacted))
  )
    return null;
  if (Number(expires) < Date.now()) return null;
  return { userId, role };
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (req.nextUrl.pathname === "/admin/login" || pathname === "/admin/denied")
    return NextResponse.next();

  const session = readSession(req.cookies.get("session")?.value);
  if (pathname.startsWith("/mypage")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/cart")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/orders")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  if (session.role !== "admin") {
    return NextResponse.redirect(new URL("/admin/denied", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/mypage/:path*",
    "/cart/:path*",
    "/orders/:path*",
  ],
};
