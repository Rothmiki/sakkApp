import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InValue } from "@libsql/client/web";

export type StorageMode = "turso" | "local" | "vercel-temp";

interface LocalSqliteDb {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...params: unknown[]): unknown[];
    get(...params: unknown[]): unknown;
    run(...params: unknown[]): { changes: number | bigint };
  };
  close(): void;
}

let tursoClient: Client | null = null;
let localDb: LocalSqliteDb | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function getStorageMode(): StorageMode {
  if (process.env.TURSO_DATABASE_URL) return "turso";
  if (process.env.VERCEL === "1") return "vercel-temp";
  return "local";
}

function getLocalDbPath(): string {
  if (process.env.CHESSFORGE_DB_PATH) return process.env.CHESSFORGE_DB_PATH;
  if (process.env.VERCEL === "1") return "/tmp/chessforge.db";
  return path.join(process.cwd(), "data", "chessforge.db");
}

function getTursoClient(): Client {
  if (tursoClient) return tursoClient;
  tursoClient = createClient({
    url: process.env.TURSO_DATABASE_URL!.trim(),
    authToken: process.env.TURSO_AUTH_TOKEN?.trim(),
  });
  return tursoClient;
}

function getLocalDb(): LocalSqliteDb {
  if (localDb) return localDb;
  // Dynamic require avoids bundler resolution issues on edge/serverless
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DatabaseSync } = require("node:sqlite") as {
    DatabaseSync: new (filePath: string) => LocalSqliteDb;
  };
  const dbPath = getLocalDbPath();
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  localDb = new DatabaseSync(dbPath);
  return localDb;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    chesscom_username TEXT NOT NULL DEFAULT '',
    current_elo INTEGER NOT NULL DEFAULT 600,
    target_elo INTEGER NOT NULL DEFAULT 2000,
    xp INTEGER NOT NULL DEFAULT 0,
    streak_days INTEGER NOT NULL DEFAULT 1,
    last_active_date TEXT NOT NULL DEFAULT '',
    tactics_rating INTEGER NOT NULL DEFAULT 650,
    sound_enabled INTEGER NOT NULL DEFAULT 1,
    board_theme TEXT NOT NULL DEFAULT 'emerald',
    ui_theme TEXT NOT NULL DEFAULT 'dark',
    locale TEXT NOT NULL DEFAULT 'hu',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_fsrs_cards (
    user_id TEXT NOT NULL,
    card_id TEXT NOT NULL,
    course_id TEXT NOT NULL,
    line_id TEXT NOT NULL,
    fen TEXT NOT NULL,
    expected_uci TEXT NOT NULL,
    stability REAL NOT NULL DEFAULT 0.4,
    difficulty REAL NOT NULL DEFAULT 5.0,
    due_at TEXT NOT NULL,
    reps INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL DEFAULT 'new',
    PRIMARY KEY (user_id, card_id)
  )`,
  `CREATE TABLE IF NOT EXISTS user_repertoires (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    side TEXT NOT NULL DEFAULT 'white',
    pgn TEXT NOT NULL,
    lines_json TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS user_puzzle_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    puzzle_id TEXT NOT NULL,
    motif TEXT NOT NULL,
    rating INTEGER NOT NULL,
    solved INTEGER NOT NULL,
    time_ms INTEGER NOT NULL DEFAULT 0,
    attempted_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS extra_puzzles (
    id TEXT PRIMARY KEY,
    fen TEXT NOT NULL,
    moves TEXT NOT NULL,
    rating INTEGER NOT NULL,
    themes TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_chesscom_games (
    user_id TEXT NOT NULL,
    game_url TEXT NOT NULL,
    username TEXT NOT NULL,
    pgn TEXT NOT NULL,
    white_user TEXT NOT NULL,
    black_user TEXT NOT NULL,
    white_elo INTEGER NOT NULL DEFAULT 0,
    black_elo INTEGER NOT NULL DEFAULT 0,
    user_color TEXT NOT NULL DEFAULT 'white',
    result TEXT NOT NULL DEFAULT 'draw',
    time_class TEXT NOT NULL DEFAULT 'rapid',
    eco_code TEXT NOT NULL DEFAULT '',
    opening_name TEXT NOT NULL DEFAULT '',
    end_time INTEGER NOT NULL DEFAULT 0,
    review_json TEXT,
    white_accuracy REAL,
    black_accuracy REAL,
    analyzed_at TEXT,
    PRIMARY KEY (user_id, game_url)
  )`,
  `CREATE TABLE IF NOT EXISTS user_personal_puzzles (
    user_id TEXT NOT NULL,
    id TEXT NOT NULL,
    source_game_url TEXT NOT NULL,
    fen TEXT NOT NULL,
    user_move_uci TEXT NOT NULL,
    best_move_uci TEXT NOT NULL,
    eval_drop_cp INTEGER NOT NULL,
    phase TEXT NOT NULL DEFAULT 'middlegame',
    classification TEXT NOT NULL DEFAULT 'blunder',
    opening_name TEXT NOT NULL DEFAULT '',
    opponent TEXT NOT NULL DEFAULT '',
    source_type TEXT NOT NULL DEFAULT 'chesscom',
    best_line_uci TEXT NOT NULL DEFAULT '',
    stability REAL NOT NULL DEFAULT 0.4,
    difficulty REAL NOT NULL DEFAULT 5.0,
    reps INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL DEFAULT 'new',
    solved_count INTEGER NOT NULL DEFAULT 0,
    due_at TEXT NOT NULL,
    PRIMARY KEY (user_id, id)
  )`,
  `CREATE TABLE IF NOT EXISTS user_vision_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    score INTEGER NOT NULL,
    accuracy INTEGER NOT NULL DEFAULT 100,
    played_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    reset_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_opening_rotation (
    user_id TEXT NOT NULL,
    course_slug TEXT NOT NULL,
    side TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'learning',
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, course_slug)
  )`,
  `CREATE TABLE IF NOT EXISTS user_sparring_matches (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    source TEXT NOT NULL,
    course_slug TEXT NOT NULL DEFAULT '',
    opening_name TEXT NOT NULL DEFAULT '',
    variation_name TEXT NOT NULL DEFAULT '',
    user_side TEXT NOT NULL,
    stockfish_elo INTEGER NOT NULL,
    outcome TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    plies INTEGER NOT NULL DEFAULT 0,
    good_moves INTEGER NOT NULL DEFAULT 0,
    inaccuracies INTEGER NOT NULL DEFAULT 0,
    mistakes INTEGER NOT NULL DEFAULT 0,
    blunders INTEGER NOT NULL DEFAULT 0,
    played_at TEXT NOT NULL
  )`,
];

const ALTER_MIGRATIONS = [
  "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'",
  "ALTER TABLE user_repertoires ADD COLUMN lines_json TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE user_repertoires ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE user_personal_puzzles ADD COLUMN opening_name TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE user_personal_puzzles ADD COLUMN opponent TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE user_personal_puzzles ADD COLUMN source_type TEXT NOT NULL DEFAULT 'chesscom'",
  "ALTER TABLE user_personal_puzzles ADD COLUMN best_line_uci TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE user_personal_puzzles ADD COLUMN stability REAL NOT NULL DEFAULT 0.4",
  "ALTER TABLE user_personal_puzzles ADD COLUMN difficulty REAL NOT NULL DEFAULT 5.0",
  "ALTER TABLE user_personal_puzzles ADD COLUMN reps INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE user_personal_puzzles ADD COLUMN lapses INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE user_personal_puzzles ADD COLUMN state TEXT NOT NULL DEFAULT 'new'",
];

async function initSchemaOnce(): Promise<void> {
  const mode = getStorageMode();
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();

  if (mode === "turso") {
    const client = getTursoClient();
    for (const stmt of SCHEMA_STATEMENTS) {
      await client.execute(stmt);
    }
    for (const alter of ALTER_MIGRATIONS) {
      try {
        await client.execute(alter);
      } catch {
        // Column already exists
      }
    }
    await client.execute({
      sql: `INSERT OR IGNORE INTO users (
        id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
        xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
      ) VALUES ('guest', 'guest@local.chessforge', 'Vendég', '', 'user', '', 600, 2000, 0, 1, ?, 650, 1, 'emerald', 'dark', 'hu', ?)`,
      args: [today, now],
    });
  } else {
    const db = getLocalDb();
    db.exec("PRAGMA journal_mode = WAL;");
    for (const stmt of SCHEMA_STATEMENTS) {
      db.exec(stmt);
    }
    for (const alter of ALTER_MIGRATIONS) {
      try {
        db.exec(alter);
      } catch {
        // Column already exists
      }
    }
    db.prepare(
      `INSERT OR IGNORE INTO users (
        id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
        xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
      ) VALUES ('guest', 'guest@local.chessforge', 'Vendég', '', 'user', '', 600, 2000, 0, 1, ?, 650, 1, 'emerald', 'dark', 'hu', ?)`
    ).run(today, now);
  }

  // Optional env-driven admin bootstrap (great for Vercel + Turso first boot!)
  const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
  if (envAdminPass && envAdminPass.length >= 8) {
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@sakkmuhely.hu").trim().toLowerCase();
    const adminUser = (process.env.ADMIN_USERNAME || "admin").trim();
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = `${salt}:${crypto.scryptSync(envAdminPass, salt, 64).toString("hex")}`;

    if (mode === "turso") {
      const client = getTursoClient();
      await client.execute({
        sql: `INSERT OR IGNORE INTO users (
          id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
          xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
        ) VALUES ('admin-root', ?, ?, ?, 'admin', '', 600, 2000, 0, 1, ?, 650, 1, 'emerald', 'dark', 'hu', ?)`,
        args: [adminEmail, adminUser, hash, today, now],
      });
    } else {
      getLocalDb()
        .prepare(
          `INSERT OR IGNORE INTO users (
            id, email, username, password_hash, role, chesscom_username, current_elo, target_elo,
            xp, streak_days, last_active_date, tactics_rating, sound_enabled, board_theme, ui_theme, locale, created_at
          ) VALUES ('admin-root', ?, ?, ?, 'admin', '', 600, 2000, 0, 1, ?, 650, 1, 'emerald', 'dark', 'hu', ?)`
        )
        .run(adminEmail, adminUser, hash, today, now);
    }
  }
}

export async function ensureDb(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = initSchemaOnce().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  args: InValue[] = []
): Promise<T[]> {
  await ensureDb();
  if (getStorageMode() === "turso") {
    const res = await getTursoClient().execute({ sql, args });
    return res.rows.map((r) => ({ ...r })) as unknown as T[];
  }
  return getLocalDb().prepare(sql).all(...args) as T[];
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  args: InValue[] = []
): Promise<T | undefined> {
  await ensureDb();
  if (getStorageMode() === "turso") {
    const res = await getTursoClient().execute({ sql, args });
    const row = res.rows[0];
    return row ? ({ ...row } as unknown as T) : undefined;
  }
  return getLocalDb().prepare(sql).get(...args) as T | undefined;
}

export async function dbRun(
  sql: string,
  args: InValue[] = []
): Promise<{ changes: number }> {
  await ensureDb();
  if (getStorageMode() === "turso") {
    const res = await getTursoClient().execute({ sql, args });
    return { changes: Number(res.rowsAffected ?? 0) };
  }
  const info = getLocalDb().prepare(sql).run(...args);
  return { changes: Number(info.changes ?? 0) };
}

/**
 * Executes many write statements in fast chunks (Turso client.batch / local SQLite transaction)
 * so importing 250-500 Chess.com games finishes well under Vercel serverless limits.
 */
export async function dbBatch(
  statements: Array<{ sql: string; args?: InValue[] }>
): Promise<number> {
  if (statements.length === 0) return 0;
  await ensureDb();

  if (getStorageMode() === "turso") {
    const client = getTursoClient();
    let totalChanges = 0;
    const CHUNK = 80;
    for (let i = 0; i < statements.length; i += CHUNK) {
      const slice = statements.slice(i, i + CHUNK).map((s) => ({
        sql: s.sql,
        args: s.args ?? [],
      }));
      const results = await client.batch(slice, "write");
      for (const r of results) {
        totalChanges += Number(r.rowsAffected ?? 0);
      }
    }
    return totalChanges;
  }

  const db = getLocalDb();
  let totalChanges = 0;
  db.exec("BEGIN");
  try {
    for (const s of statements) {
      const info = db.prepare(s.sql).run(...(s.args ?? []));
      totalChanges += Number(info.changes ?? 0);
    }
    db.exec("COMMIT");
  } catch (err) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore
    }
    throw err;
  }
  return totalChanges;
}

export async function awardXpForUser(userId: string, amount: number): Promise<void> {
  if (amount <= 0) return;
  const today = new Date().toISOString().slice(0, 10);
  const row = await dbGet<{ xp: number; streak_days: number; last_active_date: string }>(
    "SELECT xp, streak_days, last_active_date FROM users WHERE id = ?",
    [userId]
  );
  if (!row) return;

  let newStreak = row.streak_days;
  if (row.last_active_date && row.last_active_date !== today) {
    const prev = new Date(row.last_active_date + "T00:00:00Z").getTime();
    const curr = new Date(today + "T00:00:00Z").getTime();
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) newStreak += 1;
    else if (diffDays > 1) newStreak = 1;
  }

  await dbRun(
    "UPDATE users SET xp = xp + ?, streak_days = ?, last_active_date = ? WHERE id = ?",
    [Math.round(amount), newStreak, today, userId]
  );
}

export function resetDbInstance() {
  if (localDb) {
    try {
      localDb.close();
    } catch {
      // ignore
    }
    localDb = null;
  }
  tursoClient = null;
  schemaReadyPromise = null;
}
