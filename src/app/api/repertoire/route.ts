import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { awardXpForUser, dbAll, dbGet, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export interface CustomRepertoireLine {
  id: string;
  name: string;
  pgn: string;
  notes?: string;
  moveComments?: Record<number, string>;
}

interface RepertoireDbRow {
  id: string;
  name: string;
  side: "white" | "black";
  pgn: string;
  lines_json: string;
  created_at: string;
  updated_at: string;
}

function validatePgnMoves(pgn: string): string | null {
  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    if (chess.history().length === 0) return null;
    return chess.pgn();
  } catch {
    return null;
  }
}

function sanitizeLines(rawLines: unknown, fallbackPgn: string): CustomRepertoireLine[] {
  const out: CustomRepertoireLine[] = [];
  if (Array.isArray(rawLines)) {
    for (let i = 0; i < Math.min(rawLines.length, 30); i++) {
      const item = rawLines[i] as Partial<CustomRepertoireLine>;
      if (!item || typeof item.pgn !== "string") continue;
      const validPgn = validatePgnMoves(item.pgn.trim());
      if (!validPgn) continue;
      const comments: Record<number, string> = {};
      if (item.moveComments && typeof item.moveComments === "object") {
        for (const [k, v] of Object.entries(item.moveComments)) {
          const idx = parseInt(k, 10);
          if (!Number.isNaN(idx) && idx >= 0 && typeof v === "string" && v.trim()) {
            comments[idx] = v.trim().slice(0, 300);
          }
        }
      }
      out.push({
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim().slice(0, 60)
            : `line-${i + 1}`,
        name:
          typeof item.name === "string" && item.name.trim()
            ? item.name.trim().slice(0, 80)
            : `Variáció #${i + 1}`,
        pgn: validPgn,
        notes: typeof item.notes === "string" ? item.notes.trim().slice(0, 400) : "",
        moveComments: comments,
      });
    }
  }
  if (out.length === 0 && fallbackPgn) {
    const valid = validatePgnMoves(fallbackPgn);
    if (valid) {
      out.push({ id: "main", name: "Főváltozat", pgn: valid, notes: "", moveComments: {} });
    }
  }
  return out;
}

function hydrateRow(row: RepertoireDbRow) {
  let lines: CustomRepertoireLine[] = [];
  if (row.lines_json) {
    try {
      const parsed = JSON.parse(row.lines_json);
      if (Array.isArray(parsed)) lines = parsed as CustomRepertoireLine[];
    } catch {
      lines = [];
    }
  }
  if (lines.length === 0 && row.pgn) {
    lines = [{ id: `${row.id}-main`, name: "Főváltozat", pgn: row.pgn, notes: "", moveComments: {} }];
  }
  return {
    id: row.id,
    name: row.name,
    side: row.side,
    pgn: row.pgn,
    lines,
    created_at: row.created_at,
    updated_at: row.updated_at || row.created_at,
  };
}

export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const rows = await dbAll<RepertoireDbRow>(
    "SELECT id, name, side, pgn, lines_json, created_at, updated_at FROM user_repertoires WHERE user_id = ? ORDER BY created_at DESC",
    [user.id]
  );
  return NextResponse.json({ repertoires: rows.map(hydrateRow) });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const body = (await request.json()) as {
    name: string;
    side: "white" | "black";
    pgn?: string;
    lines?: CustomRepertoireLine[];
  };

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const rawPgn = typeof body.pgn === "string" ? body.pgn.trim() : "";
  const side: "white" | "black" = body.side === "black" ? "black" : "white";

  if (!name || name.length > 80 || rawPgn.length > 50_000) {
    return NextResponse.json(
      { error: "Valid name (max 80 chars) is required." },
      { status: 400 }
    );
  }

  const lines = sanitizeLines(body.lines, rawPgn);
  if (lines.length === 0) {
    return NextResponse.json(
      { error: "At least one valid PGN line with chess moves is required." },
      { status: 400 }
    );
  }

  const primaryPgn = lines[0].pgn;
  const linesJson = JSON.stringify(lines);
  if (linesJson.length > 120_000) {
    return NextResponse.json({ error: "Repertoire payload too large." }, { status: 413 });
  }

  const id = `custom-${Date.now()}`;
  const now = new Date().toISOString();
  await dbRun(
    "INSERT INTO user_repertoires (id, user_id, name, side, pgn, lines_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [id, user.id, name, side, primaryPgn, linesJson, now, now]
  );

  await awardXpForUser(user.id, 20);
  return NextResponse.json({
    id,
    name,
    side,
    pgn: primaryPgn,
    lines,
    created_at: now,
    updated_at: now,
  });
}

export async function PATCH(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json()) as {
    id: string;
    name?: string;
    side?: "white" | "black";
    pgn?: string;
    lines?: CustomRepertoireLine[];
  };

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "Missing repertoire id." }, { status: 400 });
  }

  const existing = await dbGet<RepertoireDbRow>(
    "SELECT id, name, side, pgn, lines_json, created_at, updated_at FROM user_repertoires WHERE id = ? AND user_id = ?",
    [id, user.id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Repertoire not found." }, { status: 404 });
  }

  const name =
    typeof body.name === "string" && body.name.trim()
      ? body.name.trim().slice(0, 80)
      : existing.name;
  const side: "white" | "black" =
    body.side === "black" ? "black" : body.side === "white" ? "white" : existing.side;
  const fallbackPgn = typeof body.pgn === "string" && body.pgn.trim() ? body.pgn.trim() : existing.pgn;
  const lines = body.lines ? sanitizeLines(body.lines, fallbackPgn) : hydrateRow(existing).lines;

  if (lines.length === 0) {
    return NextResponse.json(
      { error: "At least one valid line with chess moves is required." },
      { status: 400 }
    );
  }

  const primaryPgn = lines[0].pgn;
  const linesJson = JSON.stringify(lines);
  if (linesJson.length > 120_000) {
    return NextResponse.json({ error: "Repertoire payload too large." }, { status: 413 });
  }

  const now = new Date().toISOString();
  await dbRun(
    "UPDATE user_repertoires SET name = ?, side = ?, pgn = ?, lines_json = ?, updated_at = ? WHERE id = ? AND user_id = ?",
    [name, side, primaryPgn, linesJson, now, id, user.id]
  );

  return NextResponse.json({
    id,
    name,
    side,
    pgn: primaryPgn,
    lines,
    created_at: existing.created_at,
    updated_at: now,
  });
}

export async function DELETE(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await dbRun("DELETE FROM user_repertoires WHERE id = ? AND user_id = ?", [id, user.id]);
  return NextResponse.json({ deleted: true });
}
