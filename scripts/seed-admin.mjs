import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createClient } from "@libsql/client/web";

const EMAIL = (process.env.ADMIN_EMAIL || "admin@sakkmuhely.hu").trim().toLowerCase();
const USERNAME = (process.env.ADMIN_USERNAME || "admin").trim();
const PASSWORD = (process.env.ADMIN_PASSWORD || "").trim();

if (!PASSWORD || PASSWORD.length < 8) {
  console.error(
    "Error: ADMIN_PASSWORD environment variable is required (min. 8 characters).\n" +
      'Example (PowerShell): $env:ADMIN_PASSWORD="YourStrongPassword123!"; node scripts/seed-admin.mjs'
  );
  process.exit(1);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const passwordHash = hashPassword(PASSWORD);

  if (process.env.TURSO_DATABASE_URL) {
    const client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    try {
      await client.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'");
    } catch {
      // column exists
    }
    const existing = await client.execute({
      sql: "SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?",
      args: [EMAIL, USERNAME.toLowerCase()],
    });
    if (existing.rows.length > 0) {
      await client.execute({
        sql: "UPDATE users SET role = 'admin', password_hash = ?, email = ?, username = ? WHERE id = ?",
        args: [passwordHash, EMAIL, USERNAME, existing.rows[0].id],
      });
    } else {
      await client.execute({
        sql: `INSERT INTO users (
          id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
          xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
        ) VALUES ('admin-root', ?, ?, ?, 'admin', '', 600, 2000, 0, 1, ?, 650, 1, 'emerald', 'dark', 'hu', ?)`,
        args: [EMAIL, USERNAME, passwordHash, today, now],
      });
    }
    console.log(`Admin account ready on Turso: ${USERNAME} (${EMAIL})`);
    return;
  }

  const dbPath = path.join(process.cwd(), "data", "chessforge.db");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  try {
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'");
  } catch {
    // column exists
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?")
    .get(EMAIL, USERNAME.toLowerCase());

  if (existing && existing.id) {
    db.prepare(
      "UPDATE users SET role = 'admin', password_hash = ?, email = ?, username = ? WHERE id = ?"
    ).run(passwordHash, EMAIL, USERNAME, existing.id);
    console.log(`Updated existing admin account (${existing.id}): ${USERNAME} / ${EMAIL}`);
  } else {
    db.prepare(
      `INSERT INTO users (
        id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
        xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
      ) VALUES ('admin-root', ?, ?, ?, 'admin', '', 600, 2000, 0, 1, ?, 650, 1, 'emerald', 'dark', 'hu', ?)`
    ).run(EMAIL, USERNAME, passwordHash, today, now);
    console.log(`Created admin account (admin-root): ${USERNAME} / ${EMAIL}`);
  }
  db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
