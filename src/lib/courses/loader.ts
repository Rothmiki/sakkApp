import fs from "node:fs";
import path from "node:path";
import { getOpeningCourseBySlug } from "@/data/openings";
import type {
  ChessPuzzle,
  EloBracketStats,
  OpeningCourse,
  OpeningCourseExtension,
} from "@/types/chess";

const COURSES_DIR = path.join(process.cwd(), "src", "data", "courses");
const STATS_DIR = path.join(process.cwd(), "src", "data", "opening-stats");
const PUZZLES_DIR = path.join(process.cwd(), "src", "data", "puzzles", "by-opening");

const SAFE_SLUG_RE = /^[a-z0-9-]+$/;

function readJsonIfExists<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return null;
  }
}

/**
 * Loads a course enriched lazily on the server with:
 * - Golden 12-Pillar bilingual extension (src/data/courses/<slug>.json)
 * - Lichess Elo-bracket opponent frequency stats (src/data/opening-stats/<slug>.json)
 * - Real OpeningTags-filtered Lichess tactics pack (src/data/puzzles/by-opening/<slug>.json)
 */
export function loadEnrichedCourse(slug: string): OpeningCourse | null {
  if (!SAFE_SLUG_RE.test(slug)) return null;
  const base = getOpeningCourseBySlug(slug);
  if (!base) return null;

  const ext = readJsonIfExists<OpeningCourseExtension>(path.join(COURSES_DIR, `${slug}.json`));
  const stats = readJsonIfExists<EloBracketStats>(path.join(STATS_DIR, `${slug}.json`));
  const openingPuzzles = readJsonIfExists<ChessPuzzle[]>(path.join(PUZZLES_DIR, `${slug}.json`)) ?? [];

  if (ext) {
    return {
      ...base,
      masterclassTier: ext.masterclassTier,
      overviewHu: ext.overviewHu ?? base.overviewHu,
      keyIdeasHu: ext.keyIdeasHu ?? base.keyIdeasHu,
      commonTrapsHu: ext.commonTrapsHu ?? base.commonTrapsHu,
      pawnStructureHu: ext.pawnStructureHu ?? base.pawnStructureHu,
      lines: ext.lines.length > 0 ? ext.lines : base.lines,
      pawnStructures: ext.pawnStructures,
      decisionQuizzes: ext.decisionQuizzes,
      modelGames: ext.modelGames,
      characteristicEndgames: ext.characteristicEndgames,
      eloBracketStats: stats,
      openingPuzzles,
    };
  }

  return {
    ...base,
    masterclassTier: base.lines.length >= 5 ? "masterclass" : "starter",
    eloBracketStats: stats,
    openingPuzzles,
  };
}

export interface CourseCatalogEnhancement {
  tier: "golden-12" | "masterclass" | "starter";
  chaptersCount: number;
  puzzlesCount: number;
  modelGamesCount: number;
  endgamesCount: number;
  hasBilingualNotes: boolean;
}

let cachedEnhancements: Record<string, CourseCatalogEnhancement> | null = null;

export function getCatalogEnhancements(): Record<string, CourseCatalogEnhancement> {
  if (cachedEnhancements) return cachedEnhancements;

  const result: Record<string, CourseCatalogEnhancement> = {};
  const puzzleManifest =
    readJsonIfExists<Record<string, number>>(path.join(PUZZLES_DIR, "manifest.json")) ?? {};

  if (fs.existsSync(COURSES_DIR)) {
    for (const file of fs.readdirSync(COURSES_DIR)) {
      if (!file.endsWith(".json")) continue;
      const ext = readJsonIfExists<OpeningCourseExtension>(path.join(COURSES_DIR, file));
      if (!ext) continue;
      result[ext.slug] = {
        tier: "golden-12",
        chaptersCount: ext.lines.length,
        puzzlesCount: puzzleManifest[ext.slug] ?? 0,
        modelGamesCount: ext.modelGames.length,
        endgamesCount: ext.characteristicEndgames.length,
        hasBilingualNotes: true,
      };
    }
  }

  for (const [slug, count] of Object.entries(puzzleManifest)) {
    if (!result[slug]) {
      const base = getOpeningCourseBySlug(slug);
      result[slug] = {
        tier: (base?.lines.length ?? 0) >= 5 ? "masterclass" : "starter",
        chaptersCount: base?.lines.length ?? 1,
        puzzlesCount: count,
        modelGamesCount: 0,
        endgamesCount: 0,
        hasBilingualNotes: false,
      };
    }
  }

  cachedEnhancements = result;
  return result;
}
