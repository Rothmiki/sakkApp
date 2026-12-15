import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import { createSessionCookie, getCurrentUser, hashPassword } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  isValidChessComUsername,
  isValidEmail,
  isValidUsername,
  rateLimitExceededResponse,
  validatePassword,
} from "@/lib/security";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit({
      key: `register:ip:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
      persistent: true,
    });
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSec);
    }

    const body = (await request.json()) as {
      email?: string;
      username?: string;
      password?: string;
      currentElo?: number;
      chesscomUsername?: string;
      locale?: "hu" | "en";
    };

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const chesscomUsername =
      typeof body.chesscomUsername === "string" ? body.chesscomUsername.trim() : "";

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!isValidUsername(username)) {
      return NextResponse.json(
        { error: "Username must be 2–32 characters (letters, numbers, ., _, -)." },
        { status: 400 }
      );
    }
    const pwCheck = validatePassword(password);
    if (!pwCheck.ok) {
      return NextResponse.json({ error: pwCheck.error }, { status: 400 });
    }
    if (chesscomUsername && !isValidChessComUsername(chesscomUsername)) {
      return NextResponse.json({ error: "Invalid Chess.com username format." }, { status: 400 });
    }

    const existingEmail = await dbGet("SELECT id FROM users WHERE LOWER(email) = ?", [email]);
    if (existingEmail) {
      return NextResponse.json({ error: "This email is already registered." }, { status: 409 });
    }

    const existingUser = await dbGet("SELECT id FROM users WHERE LOWER(username) = LOWER(?)", [
      username,
    ]);
    if (existingUser) {
      return NextResponse.json({ error: "This username is already taken." }, { status: 409 });
    }

    const userId = `usr_${crypto.randomBytes(10).toString("hex")}`;
    const today = new Date().toISOString().slice(0, 10);
    const now = new Date().toISOString();
    const elo = Math.max(100, Math.min(3000, Math.round(Number(body.currentElo) || 600)));
    const locale = body.locale === "en" ? "en" : "hu";

    await dbRun(
      `INSERT INTO users (
        id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
        xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
      ) VALUES (?, ?, ?, ?, 'user', ?, ?, 2000, 0, 1, ?, ?, 1, 'emerald', 'dark', ?, ?)`,
      [
        userId,
        email,
        username,
        hashPassword(password),
        chesscomUsername,
        elo,
        today,
        Math.max(550, elo),
        locale,
        now,
      ]
    );

    await createSessionCookie(userId);
    const profile = await getCurrentUser();
    return NextResponse.json({ user: profile }, { status: 201 });
  } catch (err) {
    console.error("[auth/register] Registration error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
