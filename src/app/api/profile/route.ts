import { NextResponse } from "next/server";
import { awardXpForUser, dbGet, dbRun } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isValidChessComUsername, isValidUsername } from "@/lib/security";

const VALID_BOARD_THEMES = new Set(["emerald", "brown", "slate", "blue"]);
const VALID_UI_THEMES = new Set(["dark", "light"]);
const VALID_LOCALES = new Set(["hu", "en"]);

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(user);
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = (await request.json()) as Record<string, unknown>;

    // Guests never overwrite the shared 'guest' DB record — UI prefs are persisted in localStorage
    if (!user.isAuthenticated) {
      return NextResponse.json({
        ...user,
        board_theme:
          typeof body.board_theme === "string" && VALID_BOARD_THEMES.has(body.board_theme)
            ? body.board_theme
            : user.board_theme,
        ui_theme:
          typeof body.ui_theme === "string" && VALID_UI_THEMES.has(body.ui_theme)
            ? body.ui_theme
            : user.ui_theme,
        locale:
          typeof body.locale === "string" && VALID_LOCALES.has(body.locale)
            ? body.locale
            : user.locale,
        sound_enabled:
          body.sound_enabled !== undefined ? (body.sound_enabled ? 1 : 0) : user.sound_enabled,
      });
    }

    if (typeof body.xpDelta === "number" && Number.isFinite(body.xpDelta) && body.xpDelta > 0) {
      const clampedXp = Math.min(100, Math.round(body.xpDelta));
      await awardXpForUser(user.id, clampedXp);
    }

    if (typeof body.username === "string") {
      const nextUsername = body.username.trim();
      if (!isValidUsername(nextUsername)) {
        return NextResponse.json(
          { error: "Username must be 2–32 characters (letters, numbers, ., _, -)." },
          { status: 400 }
        );
      }
      if (nextUsername.toLowerCase() !== user.username.toLowerCase()) {
        const taken = await dbGet<{ id: string }>(
          "SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?",
          [nextUsername, user.id]
        );
        if (taken) {
          return NextResponse.json({ error: "This username is already taken." }, { status: 409 });
        }
      }
      await dbRun("UPDATE users SET username = ? WHERE id = ?", [nextUsername, user.id]);
    }

    if (typeof body.chesscom_username === "string") {
      const nextChess = body.chesscom_username.trim();
      if (nextChess && !isValidChessComUsername(nextChess)) {
        return NextResponse.json({ error: "Invalid Chess.com username format." }, { status: 400 });
      }
      await dbRun("UPDATE users SET chesscom_username = ? WHERE id = ?", [nextChess, user.id]);
    }

    if (body.current_elo !== undefined) {
      const elo = Math.max(100, Math.min(3200, Math.round(Number(body.current_elo) || 600)));
      await dbRun("UPDATE users SET current_elo = ? WHERE id = ?", [elo, user.id]);
    }

    if (body.target_elo !== undefined) {
      const target = Math.max(200, Math.min(3200, Math.round(Number(body.target_elo) || 2000)));
      await dbRun("UPDATE users SET target_elo = ? WHERE id = ?", [target, user.id]);
    }

    if (body.sound_enabled !== undefined) {
      const enabled = body.sound_enabled ? 1 : 0;
      await dbRun("UPDATE users SET sound_enabled = ? WHERE id = ?", [enabled, user.id]);
    }

    if (typeof body.board_theme === "string" && VALID_BOARD_THEMES.has(body.board_theme)) {
      await dbRun("UPDATE users SET board_theme = ? WHERE id = ?", [body.board_theme, user.id]);
    }

    if (typeof body.ui_theme === "string" && VALID_UI_THEMES.has(body.ui_theme)) {
      await dbRun("UPDATE users SET ui_theme = ? WHERE id = ?", [body.ui_theme, user.id]);
    }

    if (typeof body.locale === "string" && VALID_LOCALES.has(body.locale)) {
      await dbRun("UPDATE users SET locale = ? WHERE id = ?", [body.locale, user.id]);
    }

    const updated = await getCurrentUser();
    return NextResponse.json(updated);
  } catch (err) {
    console.error("[profile] PATCH error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
