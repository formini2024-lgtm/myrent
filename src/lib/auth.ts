import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_PIN = process.env.ADMIN_PIN ?? "53577426";
const ADMIN_SECRET = process.env.ADMIN_SECRET ?? "myrent-admin-session";
export const ADMIN_COOKIE = "myrent_admin";

function sessionToken(): string {
  return createHmac("sha256", ADMIN_SECRET).update("admin").digest("hex");
}

export function verifyPin(pin: string): boolean {
  const a = Buffer.from(pin);
  const b = Buffer.from(ADMIN_PIN);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function getSessionToken(): string {
  return sessionToken();
}

export function isValidSession(token: string | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(sessionToken());
  const received = Buffer.from(token);
  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return isValidSession(store.get(ADMIN_COOKIE)?.value);
}
