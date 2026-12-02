import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "ff_admin";
const SESSION_SECONDS = 60 * 60 * 12;

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Password must be set in ADMIN_PASSWORD. If unset, admin is locked. */
export function checkAdminPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected || !input) return false;
  return safeEqual(input, expected);
}

/** Session token is an HMAC of the password, so changing ADMIN_PASSWORD signs everyone out. */
export function adminSessionToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", password).update("ff-admin-session-v1").digest("hex");
}

export function isValidAdminSession(token: string | undefined): boolean {
  const expected = adminSessionToken();
  if (!expected || !token) return false;
  return safeEqual(token, expected);
}

export const adminCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/admin",
  maxAge: SESSION_SECONDS,
};
