import type { OpeningCourse } from "@/types/chess";
import { WHITE_E4_COURSES } from "./white-e4";
import { WHITE_ANTI_COURSES } from "./white-anti";
import { WHITE_D4_FLANK_COURSES } from "./white-d4-flank";
import { BLACK_VS_E4_COURSES } from "./black-vs-e4";
import { BLACK_VS_D4_COURSES } from "./black-vs-d4";
import { BLACK_MASTERCLASSES } from "./masterclass-black";
import { WHITE_MASTERCLASSES } from "./masterclass-white";

const BASE_COURSES: OpeningCourse[] = [
  ...WHITE_E4_COURSES,
  ...WHITE_ANTI_COURSES,
  ...WHITE_D4_FLANK_COURSES,
  ...BLACK_VS_E4_COURSES,
  ...BLACK_VS_D4_COURSES,
];

const MASTERCLASS_EXTRA = {
  ...WHITE_MASTERCLASSES,
  ...BLACK_MASTERCLASSES,
};

export const ALL_OPENING_COURSES: OpeningCourse[] = BASE_COURSES.map((course) => {
  const extra = MASTERCLASS_EXTRA[course.slug];
  if (!extra) {
    return {
      ...course,
      lines: course.lines.map((l, idx) => ({
        ...l,
        eloTier: l.eloTier ?? "All Levels",
        chapterType: l.chapterType ?? (idx === 0 ? "mainline" : "response"),
      })),
    };
  }
  return {
    ...course,
    lines: [
      ...course.lines.map((l, idx) => ({
        ...l,
        eloTier: l.eloTier ?? (idx === 0 ? "1000–1400" : "1400–1800"),
        chapterType: l.chapterType ?? (idx === 0 ? "mainline" : "response"),
      })),
      ...extra,
    ],
  };
}).sort((a, b) => b.lines.length - a.lines.length); // Surface deepest Complete-Game Masterclasses first!

export function getOpeningCourseBySlug(slug: string): OpeningCourse | undefined {
  return ALL_OPENING_COURSES.find((c) => c.slug === slug);
}

/**
 * Matches a Chess.com/ECO opening name to the closest curated course slug.
 */
export function matchOpeningCourse(openingName: string, side?: "white" | "black"): OpeningCourse | null {
  const lower = openingName.toLowerCase();
  const candidates = side
    ? ALL_OPENING_COURSES.filter((c) => c.side === side)
    : ALL_OPENING_COURSES;

  const keywords: Array<[string[], string]> = [
    [["italian", "giuoco", "two knights"], "italian-game"],
    [["vienna"], "vienna-game"],
    [["ruy lopez", "spanish"], "ruy-lopez"],
    [["scotch"], "scotch-game"],
    [["king's gambit"], "kings-gambit"],
    [["evans gambit"], "evans-gambit"],
    [["danish gambit"], "danish-gambit"],
    [["four knights"], "four-knights"],
    [["ponziani"], "ponziani-opening"],
    [["bishop's opening"], "bishops-opening"],
    [["london"], "london-system"],
    [["jobava"], "jobava-london"],
    [["queen's gambit declined", "qgd"], side === "black" ? "queens-gambit-declined" : "queens-gambit"],
    [["queen's gambit"], "queens-gambit"],
    [["catalan"], "catalan-opening"],
    [["trompowsky"], "trompowsky-attack"],
    [["colle"], "colle-system"],
    [["english opening"], "english-opening"],
    [["reti", "réti"], "reti-opening"],
    [["bird"], "birds-opening"],
    [["larsen", "nimzowitsch-larsen"], "nimzowitsch-larsen"],
    [["caro-kann", "caro kann"], side === "white" ? "anti-caro-kann" : "caro-kann-defense"],
    [["scandinavian"], "scandinavian-defense"],
    [["french"], side === "white" ? "anti-french-advance" : "french-defense"],
    [["accelerated dragon"], "sicilian-accelerated-dragon"],
    [["dragon"], "sicilian-dragon"],
    [["najdorf"], "sicilian-najdorf"],
    [["alapin"], "sicilian-alapin"],
    [["smith-morra"], "smith-morra-gambit"],
    [["grand prix"], "grand-prix-attack"],
    [["closed sicilian"], "closed-sicilian"],
    [["sicilian"], side === "white" ? "sicilian-alapin" : "sicilian-accelerated-dragon"],
    [["petrov", "russian"], "petrovs-defense"],
    [["pirc", "modern defense"], "pirc-modern-defense"],
    [["alekhine"], "alekhines-defense"],
    [["stafford"], "stafford-gambit"],
    [["king's indian"], "kings-indian-defense"],
    [["slav"], "slav-defense"],
    [["nimzo-indian"], "nimzo-indian-defense"],
    [["grunfeld", "grünfeld"], "grunfeld-defense"],
    [["dutch"], "dutch-defense"],
    [["benko", "benoni"], "benoni-benko"],
    [["englund"], "englund-gambit-refutation"],
  ];

  for (const [terms, slug] of keywords) {
    if (terms.some((t) => lower.includes(t))) {
      const found = ALL_OPENING_COURSES.find((c) => c.slug === slug);
      if (found) return found;
    }
  }

  for (const c of candidates) {
    if (lower.includes(c.name.toLowerCase().split(" ")[0])) return c;
  }
  return null;
}
