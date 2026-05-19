import { NextResponse } from "next/server";

import { ADMIN_COOKIE, getSessionToken, verifyPin } from "@/lib/auth";

export async function POST(request: Request) {
  const { pin } = (await request.json()) as { pin?: string };

  if (!pin || !verifyPin(pin)) {
    return NextResponse.json({ error: "Code PIN incorrect" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, getSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
