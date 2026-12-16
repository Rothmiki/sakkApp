import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbAll, dbGet, dbRun, getStorageMode } from "@/lib/db";
import { hashPassword, requireAdmin, revokeAllUserSessions } from "@/lib/auth";
import { isValidEmail, isValidUsername, PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/security";
import { ALL_OPENING_COURSES } from "@/data/openings";
import { getCatalogEnhancements } from "@/lib/courses/loader";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const users = await dbAll<{
    id: string;
    email: string;
    username: string;
    role: string;
    chesscom_username: string;
    current_elo: number;
    target_elo: number;
    xp: number;
    streak_days: number;
    tactics_rating: number;
    locale: string;
    created_at: string;
  }>(
    `SELECT id, email, username, role, chesscom_username, current_elo, target_elo,
            xp, streak_days, tactics_rating, locale, created_at
     FROM users
     WHERE id != 'guest'
     ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, created_at DESC`
  );

  const [sessionsRow, fsrsRow, gamesRow, puzzlesRow] = await Promise.all([
    dbGet<{ c: number }>("SELECT COUNT(*) as c FROM sessions WHERE expires_at > ?", [
      new Date().toISOString(),
    ]),
    dbGet<{ c: number }>("SELECT COUNT(*) as c FROM user_fsrs_cards"),
    dbGet<{ c: number }>("SELECT COUNT(*) as c FROM user_chesscom_games"),
    dbGet<{ c: number }>("SELECT COUNT(*) as c FROM user_puzzle_attempts"),
  ]);

  const enhancements = getCatalogEnhancements();
  const goldenCount = Object.values(enhancements).filter((e) => e.tier === "golden-12").length;
  const openingPuzzlesCount = Object.values(enhancements).reduce((s, e) => s + e.puzzlesCount, 0);

  return NextResponse.json({
    users,
    stats: {
      storageMode: getStorageMode(),
      totalUsers: users.length,
      activeSessions: Number(sessionsRow?.c ?? 0),
      fsrsCards: Number(fsrsRow?.c ?? 0),
      syncedGames: Number(gamesRow?.c ?? 0),
      puzzleAttempts: Number(puzzlesRow?.c ?? 0),
      totalCourses: ALL_OPENING_COURSES.length,
      goldenCourses: goldenCount,
      openingPuzzlesCount,
    },
  });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = (await request.json()) as {
    email?: string;
    username?: string;
    password?: string;
    role?: "user" | "admin";
    currentElo?: number;
  };

  const email = body.email?.trim().toLowerCase() || "";
  const username = body.username?.trim() || "";
  const password = body.password || "";
  const role: "user" | "admin" = body.role === "admin" ? "admin" : "user";
  const currentElo = Math.max(100, Math.min(3000, Number(body.currentElo || 600)));

  const pwCheck = validatePassword(password);
  if (!isValidEmail(email) || !isValidUsername(username) || !pwCheck.ok) {
    return NextResponse.json(
      {
        error: `Érvényes email, 2–32 karakteres felhasználónév és legalább ${PASSWORD_MIN_LENGTH} karakteres jelszó szükséges.`,
      },
      { status: 400 }
    );
  }

  const existing = await dbGet<{ id: string }>(
    "SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?",
    [email, username.toLowerCase()]
  );
  if (existing) {
    return NextResponse.json({ error: "Ez az email vagy felhasználónév már foglalt." }, { status: 409 });
  }

  const id = `u_${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  await dbRun(
    `INSERT INTO users (
      id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
      xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
    ) VALUES (?, ?, ?, ?, ?, '', ?, 2000, 0, 1, ?, 650, 1, 'emerald', 'dark', 'hu', ?)`,
    [id, email, username, hashPassword(password), role, currentElo, today, now]
  );

  return NextResponse.json({ ok: true, id });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = (await request.json()) as {
    userId?: string;
    role?: "user" | "admin";
    newPassword?: string;
  };

  if (!body.userId || body.userId === "guest") {
    return NextResponse.json({ error: "Invalid userId." }, { status: 400 });
  }

  if (body.role) {
    if (body.userId === admin.id && body.role !== "admin") {
      return NextResponse.json(
        { error: "Saját admin jogosultságodat nem vonhatod meg." },
        { status: 400 }
      );
    }
    const nextRole = body.role === "admin" ? "admin" : "user";
    await dbRun("UPDATE users SET role = ? WHERE id = ?", [nextRole, body.userId]);
    if (nextRole !== "admin") {
      await revokeAllUserSessions(body.userId);
    }
  }

  if (body.newPassword) {
    const pwCheck = validatePassword(body.newPassword);
    if (!pwCheck.ok) {
      return NextResponse.json(
        { error: `Az új jelszónak legalább ${PASSWORD_MIN_LENGTH} (max. 128) karakternek kell lennie.` },
        { status: 400 }
      );
    }
    await dbRun("UPDATE users SET password_hash = ? WHERE id = ?", [
      hashPassword(body.newPassword),
      body.userId,
    ]);
    await revokeAllUserSessions(body.userId);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || "";
  if (!userId || userId === "guest" || userId === admin.id) {
    return NextResponse.json(
      { error: "Saját admin fiókodat vagy a vendég fiókot nem törölheted." },
      { status: 400 }
    );
  }

  await dbRun("DELETE FROM sessions WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_fsrs_cards WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_repertoires WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_puzzle_attempts WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_chesscom_games WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_personal_puzzles WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_vision_scores WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_opening_rotation WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM user_sparring_matches WHERE user_id = ?", [userId]);
  await dbRun("DELETE FROM users WHERE id = ?", [userId]);

  return NextResponse.json({ ok: true });
}
