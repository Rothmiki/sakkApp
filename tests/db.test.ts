import { afterEach, describe, expect, it } from "vitest";
import { awardXpForUser, dbGet, dbRun, ensureDb, resetDbInstance } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";

describe("Dual-Mode SQLite Persistence & Auth Security", () => {
  afterEach(() => {
    resetDbInstance();
    delete process.env.CHESSFORGE_DB_PATH;
    delete process.env.TURSO_DATABASE_URL;
    delete process.env.ADMIN_PASSWORD;
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_EMAIL;
  });

  it("initializes multi-user schema, default guest profile, and awards XP", async () => {
    process.env.CHESSFORGE_DB_PATH = ":memory:";
    await ensureDb();

    const guest = await dbGet<{ current_elo: number; target_elo: number; xp: number; locale: string }>(
      "SELECT current_elo, target_elo, xp, locale FROM users WHERE id = 'guest'"
    );
    expect(guest?.current_elo).toBe(600);
    expect(guest?.target_elo).toBe(2000);
    expect(guest?.xp).toBe(0);
    expect(guest?.locale).toBe("hu");

    await awardXpForUser("guest", 50);
    const updated = await dbGet<{ xp: number }>("SELECT xp FROM users WHERE id = 'guest'");
    expect(updated?.xp).toBe(50);
  });

  it("hashes passwords with scrypt salt and isolates multi-user accounts", async () => {
    process.env.CHESSFORGE_DB_PATH = ":memory:";
    await ensureDb();

    const pwHash = hashPassword("SecretChess123!");
    expect(verifyPassword("SecretChess123!", pwHash)).toBe(true);
    expect(verifyPassword("WrongPassword", pwHash)).toBe(false);

    const now = new Date().toISOString();
    await dbRun(
      `INSERT INTO users (id, email, username, password_hash, created_at) VALUES (?, ?, ?, ?, ?)`,
      ["usr_test_1", "miki@example.com", "Miki", pwHash, now]
    );
    const created = await dbGet<{ username: string }>(
      "SELECT username FROM users WHERE email = ?",
      ["miki@example.com"]
    );
    expect(created?.username).toBe("Miki");
  });

  it("bootstraps admin-root automatically from ADMIN_PASSWORD env var", async () => {
    process.env.CHESSFORGE_DB_PATH = ":memory:";
    process.env.ADMIN_EMAIL = "boss@sakkmuhely.hu";
    process.env.ADMIN_USERNAME = "bossadmin";
    process.env.ADMIN_PASSWORD = "SuperStrongAdmin2026!";

    await ensureDb();

    const admin = await dbGet<{ id: string; email: string; username: string; role: string; password_hash: string }>(
      "SELECT id, email, username, role, password_hash FROM users WHERE id = 'admin-root'"
    );
    expect(admin?.email).toBe("boss@sakkmuhely.hu");
    expect(admin?.username).toBe("bossadmin");
    expect(admin?.role).toBe("admin");
    expect(verifyPassword("SuperStrongAdmin2026!", admin?.password_hash || "")).toBe(true);
  });
});
