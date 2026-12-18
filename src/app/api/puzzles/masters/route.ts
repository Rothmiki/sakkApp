import { NextResponse } from "next/server";
import { dbAll } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { loadGmBrilliancies, type BrilliancyType } from "@/lib/puzzles/gm-brilliancies";

export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const player = searchParams.get("player")?.trim().toLowerCase() || "all";
  const type = (searchParams.get("type")?.trim() || "all") as BrilliancyType | "all";
  const courseSlug = searchParams.get("courseSlug")?.trim() || "";
  const horizonOnly = searchParams.get("horizonOnly") === "1";

  const all = loadGmBrilliancies();

  // Compute filter facets from full dataset
  const playerCounts = new Map<string, number>();
  const typeCounts: Record<string, number> = {};
  let brilliantCount = 0;
  let horizonCount = 0;

  for (const p of all) {
    playerCounts.set(p.heroPlayer, (playerCounts.get(p.heroPlayer) ?? 0) + 1);
    typeCounts[p.brilliancyType] = (typeCounts[p.brilliancyType] ?? 0) + 1;
    if (p.badge === "brilliant") brilliantCount += 1;
    if (p.isHorizonEffect) horizonCount += 1;
  }

  let filtered = all;
  if (player !== "all") {
    filtered = filtered.filter((p) => p.heroPlayer.toLowerCase() === player);
  }
  if (type !== "all") {
    filtered = filtered.filter((p) => p.brilliancyType === type);
  }
  if (courseSlug) {
    filtered = filtered.filter((p) => p.courseSlug === courseSlug);
  }
  if (horizonOnly) {
    filtered = filtered.filter((p) => p.isHorizonEffect);
  }

  const solvedRows = await dbAll<{ puzzle_id: string }>(
    "SELECT DISTINCT puzzle_id FROM user_puzzle_attempts WHERE user_id = ? AND solved = 1 AND puzzle_id LIKE 'gm-%'",
    [user.id]
  );
  const solvedIds = solvedRows.map((r) => r.puzzle_id);

  const players = Array.from(playerCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return NextResponse.json({
    puzzles: filtered,
    totalCount: all.length,
    brilliantCount,
    horizonCount,
    solvedIds,
    players,
    typeCounts,
  });
}
