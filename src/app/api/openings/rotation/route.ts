import { NextResponse } from "next/server";
import { dbAll, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { getOpeningCourseBySlug } from "@/data/openings";
import { getCatalogEnhancements, loadEnrichedCourse } from "@/lib/courses/loader";
import type { ColorSide } from "@/types/chess";

export type RotationStatus = "learning" | "active" | "mastered";
const VALID_STATUSES = new Set<string>(["learning", "active", "mastered", "none"]);

interface RotationRow {
  course_slug: string;
  side: ColorSide;
  status: RotationStatus;
  updated_at: string;
}

interface FsrsCardRow {
  course_id: string;
  line_id: string;
  reps: number;
  due_at: string;
}

export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const [rotationRows, fsrsRows] = await Promise.all([
    dbAll<RotationRow>(
      "SELECT course_slug, side, status, updated_at FROM user_opening_rotation WHERE user_id = ? ORDER BY updated_at DESC",
      [user.id]
    ),
    dbAll<FsrsCardRow>(
      "SELECT course_id, line_id, reps, due_at FROM user_fsrs_cards WHERE user_id = ?",
      [user.id]
    ),
  ]);

  const enhancements = getCatalogEnhancements();
  const now = Date.now();

  // Group FSRS progress by course -> line
  const cardsByCourse = new Map<
    string,
    { learnedCards: number; dueCards: number; byLine: Map<string, number> }
  >();
  for (const row of fsrsRows) {
    const entry = cardsByCourse.get(row.course_id) ?? {
      learnedCards: 0,
      dueCards: 0,
      byLine: new Map<string, number>(),
    };
    if (Number(row.reps) >= 1) {
      entry.learnedCards += 1;
      entry.byLine.set(row.line_id, (entry.byLine.get(row.line_id) ?? 0) + 1);
    }
    if (new Date(row.due_at).getTime() <= now) {
      entry.dueCards += 1;
    }
    cardsByCourse.set(row.course_id, entry);
  }

  // Compute exact chapter completion for every tracked or drilled course
  const trackedSlugs = new Set<string>([
    ...rotationRows.map((r) => r.course_slug),
    ...Array.from(cardsByCourse.keys()),
  ]);

  const progressBySlug: Record<
    string,
    {
      completedChapters: number;
      totalChapters: number;
      progressPct: number;
      learnedCards: number;
      dueCards: number;
    }
  > = {};

  for (const slug of trackedSlugs) {
    const stats = cardsByCourse.get(slug);
    const totalFromCatalog = enhancements[slug]?.chaptersCount ?? getOpeningCourseBySlug(slug)?.lines.length ?? 0;

    if (!stats || stats.learnedCards === 0) {
      progressBySlug[slug] = {
        completedChapters: 0,
        totalChapters: totalFromCatalog,
        progressPct: 0,
        learnedCards: 0,
        dueCards: stats?.dueCards ?? 0,
      };
      continue;
    }

    const enriched = loadEnrichedCourse(slug);
    if (!enriched) {
      progressBySlug[slug] = {
        completedChapters: 0,
        totalChapters: totalFromCatalog,
        progressPct: 0,
        learnedCards: stats.learnedCards,
        dueCards: stats.dueCards,
      };
      continue;
    }

    let completedChapters = 0;
    for (const line of enriched.lines) {
      const playerMoves = line.moves.filter((_, idx) =>
        enriched.side === "white" ? idx % 2 === 0 : idx % 2 === 1
      ).length;
      if (playerMoves > 0 && (stats.byLine.get(line.id) ?? 0) >= playerMoves) {
        completedChapters += 1;
      }
    }

    const totalChapters = enriched.lines.length;
    progressBySlug[slug] = {
      completedChapters,
      totalChapters,
      progressPct: totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0,
      learnedCards: stats.learnedCards,
      dueCards: stats.dueCards,
    };
  }

  const items = rotationRows.map((r) => ({
    ...r,
    ...(progressBySlug[r.course_slug] ?? {
      completedChapters: 0,
      totalChapters: enhancements[r.course_slug]?.chaptersCount ?? 0,
      progressPct: 0,
      learnedCards: 0,
      dueCards: 0,
    }),
  }));

  return NextResponse.json({
    items,
    progressBySlug,
  });
}

export async function PUT(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      courseSlug?: string;
      status?: string;
    };

    const courseSlug = typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";
    const status = typeof body.status === "string" ? body.status.trim() : "";

    if (!courseSlug || !VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid rotation payload." }, { status: 400 });
    }

    const base = getOpeningCourseBySlug(courseSlug);
    if (!base) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    if (status === "none") {
      await dbRun(
        "DELETE FROM user_opening_rotation WHERE user_id = ? AND course_slug = ?",
        [user.id, base.slug]
      );
      return NextResponse.json({ ok: true, courseSlug: base.slug, status: "none" });
    }

    const now = new Date().toISOString();
    await dbRun(
      `INSERT INTO user_opening_rotation (user_id, course_slug, side, status, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, course_slug) DO UPDATE SET
         status = excluded.status,
         updated_at = excluded.updated_at`,
      [user.id, base.slug, base.side, status, now]
    );

    return NextResponse.json({
      ok: true,
      courseSlug: base.slug,
      side: base.side,
      status,
      updated_at: now,
    });
  } catch (err) {
    console.error("[openings/rotation] PUT error:", err);
    return NextResponse.json({ error: "Failed to update rotation." }, { status: 500 });
  }
}
