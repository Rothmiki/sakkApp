import crypto from "node:crypto";
import { cookies } from "next/headers";
import { dbGet, dbRun, getStorageMode } from "@/lib/db";
import type { UserProfile } from "@/types/chess";

export const SESSION_COOKIE_NAME = "chessforge_session";
const SESSION_TTL_DAYS = 30;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 128 ||
    !storedHash ||
    !storedHash.includes(":")
  ) {
    return false;
  }
  try {
    const [salt, originalHex] = storedHash.split(":");
    if (!salt || !originalHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function createSessionCookie(userId: string): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await dbRun(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    [tokenHash, userId, expiresAt.toISOString(), now.toISOString()]
  );

  const cookieStore = await cookies();
  const isHttpsProd =
    process.env.VERCEL === "1" || process.env.COOKIE_SECURE === "true";
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsProd,
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function revokeAllUserSessions(
  userId: string,
  exceptRawToken?: string
): Promise<void> {
  if (exceptRawToken) {
    await dbRun("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?", [
      userId,
      sha256(exceptRawToken),
    ]);
  } else {
    await dbRun("DELETE FROM sessions WHERE user_id = ?", [userId]);
  }
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    await dbRun("DELETE FROM sessions WHERE token_hash = ?", [sha256(rawToken)]);
  }
  const isHttpsProd =
    process.env.VERCEL === "1" || process.env.COOKIE_SECURE === "true";
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsProd,
    path: "/",
    maxAge: 0,
  });
}

interface RawUserRow {
  id: string;
  email: string;
  username: string;
  role?: string;
  chesscom_username: string;
  current_elo: number;
  target_elo: number;
  xp: number;
  streak_days: number;
  last_active_date: string;
  tactics_rating: number;
  sound_enabled: number;
  board_theme: string;
  ui_theme: string;
  locale: string;
}

function buildGuestProfile(): UserProfile {
  return {
    id: "guest",
    email: "",
    username: "Vendég",
    role: "user",
    isAuthenticated: false,
    storageMode: getStorageMode(),
    chesscom_username: "",
    current_elo: 600,
    target_elo: 2000,
    xp: 0,
    streak_days: 1,
    last_active_date: "",
    tactics_rating: 650,
    sound_enabled: 1,
    board_theme: "emerald",
    ui_theme: "dark",
    locale: "hu",
  };
}

export async function getCurrentUser(): Promise<UserProfile> {
  let userId: string | null = null;

  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) {
      return buildGuestProfile();
    }
    const sess = await dbGet<{ user_id: string; expires_at: string }>(
      "SELECT user_id, expires_at FROM sessions WHERE token_hash = ?",
      [sha256(rawToken)]
    );
    if (sess && new Date(sess.expires_at).getTime() > Date.now()) {
      userId = sess.user_id;
    } else if (sess) {
      // Opportunistically clean up expired session tokens
      await dbRun("DELETE FROM sessions WHERE token_hash = ?", [sha256(rawToken)]);
    }
  } catch {
    // Outside request context (e.g. build) fallback to guest
    return buildGuestProfile();
  }

  if (!userId) {
    return buildGuestProfile();
  }

  const row = await dbGet<RawUserRow>(
    `SELECT id, email, username, role, chesscom_username, current_elo, target_elo, xp,
            streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale
     FROM users WHERE id = ?`,
    [userId]
  );

  if (!row) {
    return buildGuestProfile();
  }

  return {
    id: row.id,
    email: row.email ?? "",
    username: row.username ?? "Player",
    role: row.role === "admin" ? "admin" : "user",
    isAuthenticated: true,
    storageMode: getStorageMode(),
    chesscom_username: row.chesscom_username ?? "",
    current_elo: Number(row.current_elo ?? 600),
    target_elo: Number(row.target_elo ?? 2000),
    xp: Number(row.xp ?? 0),
    streak_days: Number(row.streak_days ?? 1),
    last_active_date: row.last_active_date ?? "",
    tactics_rating: Number(row.tactics_rating ?? 650),
    sound_enabled: Number(row.sound_enabled ?? 1),
    board_theme: row.board_theme ?? "emerald",
    ui_theme: row.ui_theme === "light" ? "light" : "dark",
    locale: row.locale === "en" ? "en" : "hu",
  };
}

export async function requireAuth(): Promise<UserProfile | null> {
  const user = await getCurrentUser();
  if (!user.isAuthenticated) return null;
  return user;
}

export async function requireAdmin(): Promise<UserProfile | null> {
  const user = await getCurrentUser();
  if (!user.isAuthenticated || user.role !== "admin") return null;
  return user;
}
