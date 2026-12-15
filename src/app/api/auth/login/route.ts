import { NextResponse } from "next/server";
import { dbGet } from "@/lib/db";
import { createSessionCookie, getCurrentUser, verifyPassword } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  PASSWORD_MAX_LENGTH,
  rateLimitExceededResponse,
} from "@/lib/security";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const ipLimit = await checkRateLimit({
      key: `login:ip:${ip}`,
      limit: 25,
      windowMs: 15 * 60 * 1000,
      persistent: true,
    });
    if (!ipLimit.allowed) {
      return rateLimitExceededResponse(ipLimit.retryAfterSec);
    }

    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = typeof body.identifier === "string" ? body.identifier.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password || identifier.length > 254 || password.length > PASSWORD_MAX_LENGTH) {
      return NextResponse.json(
        { error: "Email/username and password are required." },
        { status: 400 }
      );
    }

    const accountLimit = await checkRateLimit({
      key: `login:acct:${ip}:${identifier}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
      persistent: true,
    });
    if (!accountLimit.allowed) {
      return rateLimitExceededResponse(accountLimit.retryAfterSec);
    }

    const row = await dbGet<{ id: string; password_hash: string }>(
      "SELECT id, password_hash FROM users WHERE (LOWER(email) = ? OR LOWER(username) = ?) AND id != 'guest'",
      [identifier, identifier]
    );

    if (!row || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    await createSessionCookie(row.id);
    const profile = await getCurrentUser();
    return NextResponse.json({ user: profile });
  } catch (err) {
    console.error("[auth/login] Sign in error:", err);
    return NextResponse.json({ error: "Sign in failed." }, { status: 500 });
  }
}
