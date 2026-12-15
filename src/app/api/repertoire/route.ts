import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { awardXpForUser, dbAll, dbRun, getStorageMode } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  const rows = await dbAll(
    "SELECT id, name, side, pgn, created_at FROM user_repertoires WHERE user_id = ? ORDER BY created_at DESC",
    [user.id]
  );
  return NextResponse.json({ repertoires: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user.isAuthenticated && getStorageMode() !== "local") {
    return NextResponse.json(
      { error: "Please sign in to save custom repertoires." },
      { status: 401 }
    );
  }
  const body = (await request.json()) as {
    name: string;
    side: "white" | "black";
    pgn: string;
  };

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const pgn = typeof body.pgn === "string" ? body.pgn.trim() : "";
  const side: "white" | "black" = body.side === "black" ? "black" : "white";

  if (!name || !pgn || name.length > 80 || pgn.length > 50_000) {
    return NextResponse.json(
      { error: "Valid name (max 80 chars) and PGN (max 50 KB) are required." },
      { status: 400 }
    );
  }

  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    if (chess.history().length === 0) {
      return NextResponse.json({ error: "No valid moves found in PGN" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid PGN format" }, { status: 400 });
  }

  const id = `custom-${Date.now()}`;
  const createdAt = new Date().toISOString();
  await dbRun(
    "INSERT INTO user_repertoires (id, user_id, name, side, pgn, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [id, user.id, name, side, pgn, createdAt]
  );

  await awardXpForUser(user.id, 20);
  return NextResponse.json({
    id,
    name,
    side,
    pgn,
    created_at: createdAt,
  });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user.isAuthenticated && getStorageMode() !== "local") {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await dbRun("DELETE FROM user_repertoires WHERE id = ? AND user_id = ?", [id, user.id]);
  return NextResponse.json({ deleted: true });
}
