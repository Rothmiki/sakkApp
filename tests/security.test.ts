import { afterEach, describe, expect, it } from "vitest";
import { dbAll, dbRun, ensureDb, resetDbInstance } from "@/lib/db";
import { hashPassword, revokeAllUserSessions, verifyPassword } from "@/lib/auth";
import {
  checkRateLimit,
  isSafeChessComArchiveUrl,
  isValidChessComUsername,
  isValidEmail,
  isValidUsername,
  resetRateLimitStore,
  validatePassword,
} from "@/lib/security";

describe("Production Security Hardening", () => {
  afterEach(() => {
    resetRateLimitStore();
    resetDbInstance();
    delete process.env.CHESSFORGE_DB_PATH;
    delete process.env.TURSO_DATABASE_URL;
  });

  it("validates passwords, emails, usernames, and Chess.com archive URLs strictly (SSRF guard)", () => {
    expect(validatePassword("short7").ok).toBe(false);
    expect(validatePassword("ValidPass123!").ok).toBe(true);
    expect(validatePassword("x".repeat(129)).ok).toBe(false);

    expect(isValidEmail("player@sakkmuhely.hu")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);

    expect(isValidUsername("Miki_2000")).toBe(true);
    expect(isValidUsername("a")).toBe(false);
    expect(isValidUsername("bad user name!")).toBe(false);

    expect(isValidChessComUsername("GothamChess")).toBe(true);
    expect(isValidChessComUsername("../admin")).toBe(false);

    expect(isSafeChessComArchiveUrl("https://api.chess.com/pub/player/hikaru/games/2026/12")).toBe(true);
    expect(isSafeChessComArchiveUrl("http://169.254.169.254/latest/meta-data/")).toBe(false);
    expect(isSafeChessComArchiveUrl("https://evil.example.com/pub/player/hikaru")).toBe(false);
  });

  it("handles malformed hashes and oversized passwords safely in verifyPassword", () => {
    const hash = hashPassword("StrongPass123!");
    expect(verifyPassword("StrongPass123!", hash)).toBe(true);
    expect(verifyPassword("x".repeat(200), hash)).toBe(false);
    expect(verifyPassword("StrongPass123!", "malformed-without-colon")).toBe(false);
    expect(verifyPassword("StrongPass123!", "salt:not-valid-hex-zzz")).toBe(false);
  });

  it("enforces both in-memory and persistent SQLite rate limits", async () => {
    process.env.CHESSFORGE_DB_PATH = ":memory:";
    await ensureDb();

    const r1 = await checkRateLimit({ key: "test:login", limit: 2, windowMs: 60_000, persistent: true });
    const r2 = await checkRateLimit({ key: "test:login", limit: 2, windowMs: 60_000, persistent: true });
    const r3 = await checkRateLimit({ key: "test:login", limit: 2, windowMs: 60_000, persistent: true });

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.retryAfterSec).toBeGreaterThan(0);

    // Even after clearing in-memory cache (simulating cold start), persistent DB still blocks
    resetRateLimitStore();
    const r4 = await checkRateLimit({ key: "test:login", limit: 2, windowMs: 60_000, persistent: true });
    expect(r4.allowed).toBe(false);
  });

  it("revokes all existing sessions on password change / admin reset", async () => {
    process.env.CHESSFORGE_DB_PATH = ":memory:";
    await ensureDb();

    const future = new Date(Date.now() + 86_400_000).toISOString();
    const now = new Date().toISOString();
    await dbRun(
      "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
      ["hash_device_1", "usr_sec_1", future, now]
    );
    await dbRun(
      "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
      ["hash_device_2", "usr_sec_1", future, now]
    );
    await dbRun(
      "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
      ["hash_other_user", "usr_other", future, now]
    );

    await revokeAllUserSessions("usr_sec_1");

    const remainingTarget = await dbAll("SELECT token_hash FROM sessions WHERE user_id = ?", ["usr_sec_1"]);
    const remainingOther = await dbAll("SELECT token_hash FROM sessions WHERE user_id = ?", ["usr_other"]);
    expect(remainingTarget.length).toBe(0);
    expect(remainingOther.length).toBe(1);
  });
});
