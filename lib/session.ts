import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { io } from "next/cache";

const COOKIES_NAME = "session";
const MAX_AGE = 60 * 60 * 24 * 7;

export type Role = "user" | "admin";

// 값에 서명 붙이기
function sign(value: string) {
  return createHmac("sha256", process.env.SESSION_SECRET!)
    .update(value)
    .digest("base64url");
}

// 로그인 성공 시 쿠키 저장
export async function createSession(userId: string, role: Role) {
  const expires = Date.now() + MAX_AGE * 1000;
  const payload = `${userId}.${role}.${expires}`;
  (await cookies()).set(COOKIES_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

// 쿠키를 읽고 로그인 상태 검증
export async function getSession() {
  const value = (await cookies()).get(COOKIES_NAME)?.value;
  if (!value) return null;

  const [userId, role, expires, signature] = value.split(".");
  if (!userId || !role || !expires || !signature) return null;

  const expected = sign(`${userId}.${role}.${expires}`);
  if (
    signature.length !== expected.length ||
    !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  )
    return null;
  await io();
  if (Number(expires) < Date.now()) return null;

  if (role !== "user" && role !== "admin") return null;
  return { userId, role: role as Role };
}

// 로그아웃 시 쿠키 삭제
export async function deleteSession() {
  (await cookies()).delete(COOKIES_NAME);
}
