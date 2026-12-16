import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { awardXpForUser, dbAll, dbBatch, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { detectOpeningFromMoves } from "@/lib/eco";
import {
  checkRateLimit,
  isSafeChessComArchiveUrl,
  isValidChessComUsername,
  rateLimitExceededResponse,
} from "@/lib/security";

const CHESSCOM_HEADERS = {
  "User-Agent": "ChessForgeApp/2.0 (https://chessforge.vercel.app; study-platform)",
  Accept: "application/json",
};

interface ChessComRawGame {
  url: string;
  pgn?: string;
  time_class?: string;
  rules?: string;
  end_time?: number;
  white: { username: string; rating: number; result: string };
  black: { username: string; rating: number; result: string };
}

function normalizeResult(res: string): "win" | "loss" | "draw" {
  if (res === "win") return "win";
  if (
    res === "agreed" ||
    res === "repetition" ||
    res === "stalemate" ||
    res === "insufficient" ||
    res === "50move" ||
    res === "timevsinsufficient"
  ) {
    return "draw";
  }
  return "loss";
}

/**
 * Fast PGN header parser for Chess.com [ECO] and [ECOUrl] headers (~100x faster than chess.loadPgn).
 * Falls back to full chess.js ECO detection only when headers are missing.
 */
function extractOpeningFast(pgn: string): { ecoCode: string; openingName: string } {
  const ecoMatch = pgn.match(/^\[ECO\s+"([^"]+)"\]/m);
  const urlMatch = pgn.match(/^\[ECOUrl\s+"https?:\/\/[^"]+\/openings\/([^"]+)"\]/m);
  if (ecoMatch && urlMatch) {
    const rawSlug = decodeURIComponent(urlMatch[1])
      .replace(/-\d+\.\..*$/, "")
      .replace(/-\d+\..*$/, "")
      .replace(/-/g, " ")
      .trim();
    if (rawSlug) {
      return { ecoCode: ecoMatch[1], openingName: rawSlug };
    }
  }

  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    const det = detectOpeningFromMoves(chess.history());
    if (det.opening) {
      return { ecoCode: det.opening.eco, openingName: det.opening.name };
    }
  } catch {
    // fallback below
  }
  return { ecoCode: ecoMatch?.[1] || "A00", openingName: "Unclassified Opening" };
}

const ONLINE_TIME_CLASSES = new Set(["rapid", "blitz", "bullet", "daily"]);
const LIVE_TIME_CLASSES = new Set(["rapid", "blitz", "bullet"]);

function matchesRequestedTimeClass(tc: string | undefined, requested: string): boolean {
  const norm = (tc || "").toLowerCase();
  if (!ONLINE_TIME_CLASSES.has(norm)) return false;
  if (requested === "all") return true;
  if (requested === "live") return LIVE_TIME_CLASSES.has(norm);
  return norm === requested;
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const limit = await checkRateLimit({
      key: `chesscom-sync:${user.id}`,
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSec);
    }

    const body = (await request.json()) as {
      username?: string;
      maxGames?: number;
      timeClass?: string;
    };
    const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    if (!username || !isValidChessComUsername(username)) {
      return NextResponse.json(
        { error: "Please enter a valid Chess.com username (3–25 letters, numbers, _, -)." },
        { status: 400 }
      );
    }

    const requestedMax = Number(body.maxGames) || 100;
    const maxGames = Math.max(30, Math.min(500, Math.round(requestedMax)));
    const reqTimeClass =
      typeof body.timeClass === "string" &&
      ["live", "rapid", "blitz", "bullet", "daily", "all"].includes(body.timeClass.toLowerCase())
        ? body.timeClass.toLowerCase()
        : "live";

    const [profileRes, statsRes, archivesRes, existingRows] = await Promise.all([
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}`, {
        headers: CHESSCOM_HEADERS,
        cache: "no-store",
      }),
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/stats`, {
        headers: CHESSCOM_HEADERS,
        cache: "no-store",
      }),
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/games/archives`, {
        headers: CHESSCOM_HEADERS,
        cache: "no-store",
      }),
      dbAll<{ game_url: string }>(
        "SELECT game_url FROM user_chesscom_games WHERE user_id = ? AND LOWER(username) = ?",
        [user.id, username]
      ),
    ]);

    if (profileRes.status === 404) {
      return NextResponse.json(
        { error: `Chess.com player "${username}" was not found.` },
        { status: 404 }
      );
    }
    if (!profileRes.ok) {
      return NextResponse.json(
        { error: `Chess.com API returned ${profileRes.status}` },
        { status: 502 }
      );
    }

    const profileData = await profileRes.json();
    const statsData = statsRes.ok ? await statsRes.json() : {};
    const archivesData = archivesRes.ok
      ? ((await archivesRes.json()) as { archives?: string[] })
      : { archives: [] };

    const existingUrls = new Set(existingRows.map((r) => r.game_url));

    // Walk all available monthly archives newest-first in parallel chunks of 4 until maxGames is reached
    const archiveUrls = (archivesData.archives || [])
      .filter((u) => isSafeChessComArchiveUrl(u))
      .reverse();

    const collected: ChessComRawGame[] = [];
    const CHUNK = 4;
    for (let i = 0; i < archiveUrls.length && collected.length < maxGames; i += CHUNK) {
      const batchUrls = archiveUrls.slice(i, i + CHUNK);
      const responses = await Promise.all(
        batchUrls.map((url) =>
          fetch(url, { headers: CHESSCOM_HEADERS, cache: "no-store" })
            .then((r) => (r.ok ? (r.json() as Promise<{ games?: ChessComRawGame[] }>) : null))
            .catch(() => null)
        )
      );

      for (const gData of responses) {
        if (!gData?.games) continue;
        const stdGames = gData.games
          .filter(
            (g) =>
              g.rules === "chess" &&
              g.pgn &&
              matchesRequestedTimeClass(g.time_class, reqTimeClass)
          )
          .reverse();
        for (const g of stdGames) {
          collected.push(g);
          if (collected.length >= maxGames) break;
        }
        if (collected.length >= maxGames) break;
      }
    }

    const rapidRating = statsData?.chess_rapid?.last?.rating;
    const blitzRating = statsData?.chess_blitz?.last?.rating;
    const bestCurrentElo = rapidRating || blitzRating;

    // Only auto-save chesscom_username & Elo if user hasn't set one yet OR is syncing their own saved account
    const savedHandle = (user.chesscom_username || "").trim().toLowerCase();
    const isOwnAccount = !savedHandle || savedHandle === username;
    if (isOwnAccount) {
      if (bestCurrentElo) {
        await dbRun("UPDATE users SET chesscom_username = ?, current_elo = ? WHERE id = ?", [
          username,
          bestCurrentElo,
          user.id,
        ]);
      } else if (!savedHandle) {
        await dbRun("UPDATE users SET chesscom_username = ? WHERE id = ?", [username, user.id]);
      }
    }

    // Build batch INSERT statements only for games not yet in DB
    const insertStatements: Array<{ sql: string; args: (string | number)[] }> = [];
    for (const g of collected) {
      if (!g.pgn || existingUrls.has(g.url)) continue;
      existingUrls.add(g.url);

      const isWhite = g.white.username.toLowerCase() === username;
      const userColor = isWhite ? "white" : "black";
      const result = normalizeResult(isWhite ? g.white.result : g.black.result);
      const { ecoCode, openingName } = extractOpeningFast(g.pgn);

      insertStatements.push({
        sql: `INSERT INTO user_chesscom_games (
          user_id, game_url, username, pgn, white_user, black_user, white_elo, black_elo,
          user_color, result, time_class, eco_code, opening_name, end_time
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, game_url) DO NOTHING`,
        args: [
          user.id,
          g.url,
          username,
          g.pgn,
          g.white.username,
          g.black.username,
          g.white.rating || 0,
          g.black.rating || 0,
          userColor,
          result,
          g.time_class || "rapid",
          ecoCode,
          openingName,
          g.end_time || 0,
        ],
      });
    }

    const importedCount = await dbBatch(insertStatements);

    if (importedCount > 0) await awardXpForUser(user.id, 25);

    return NextResponse.json({
      profile: {
        username: profileData.username || username,
        avatar: profileData.avatar || null,
        rapid: statsData?.chess_rapid?.last?.rating ?? null,
        blitz: statsData?.chess_blitz?.last?.rating ?? null,
        bullet: statsData?.chess_bullet?.last?.rating ?? null,
      },
      importedCount,
      totalFetched: collected.length,
      totalStored: existingUrls.size,
    });
  } catch (err) {
    console.error("[chesscom/sync] Error:", err);
    return NextResponse.json({ error: "Failed to sync with Chess.com API." }, { status: 500 });
  }
}
