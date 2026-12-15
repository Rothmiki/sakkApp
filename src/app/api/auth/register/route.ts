import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import { createSessionCookie, getCurrentUser, hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      username?: string;
      password?: string;
      currentElo?: number;
      chesscomUsername?: string;
      locale?: "hu" | "en";
    };

    const email = body.email?.trim().toLowerCase() || "";
    const username = body.username?.trim() || "";
    const password = body.password || "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (username.length < 2 || username.length > 32) {
      return NextResponse.json(
        { error: "Username must be between 2 and 32 characters." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const existingEmail = await dbGet("SELECT id FROM users WHERE email = ?", [email]);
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
    const elo = Math.max(100, Math.min(3000, Number(body.currentElo) || 600));
    const locale = body.locale === "en" ? "en" : "hu";

    await dbRun(
      `INSERT INTO users (
        id, email, username, password_hash, chesscom_username, current_elo, target_elo,
        xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 2000, 0, 1, ?, ?, 1, 'emerald', 'dark', ?, ?)`,
      [
        userId,
        email,
        username,
        hashPassword(password),
        body.chesscomUsername?.trim() || "",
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
    return NextResponse.json(
      { error: "Registration failed.", details: String(err) },
      { status: 500 }
    );
  }
}
