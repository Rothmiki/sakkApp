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
    [["italian", "giuoco", "two knights"], side === "black" ? "two-knights-e5-defense" : "italian-game"],
    [["vienna"], side === "black" ? "two-knights-e5-defense" : "vienna-game"],
    [["ruy lopez", "spanish"], side === "black" ? "two-knights-e5-defense" : "ruy-lopez"],
    [["scotch"], side === "black" ? "two-knights-e5-defense" : "scotch-game"],
    [["king's gambit"], side === "black" ? "two-knights-e5-defense" : "kings-gambit"],
    [["evans gambit"], side === "black" ? "two-knights-e5-defense" : "evans-gambit"],
    [["danish gambit"], side === "black" ? "two-knights-e5-defense" : "danish-gambit"],
    [["four knights", "three knights"], side === "black" ? "two-knights-e5-defense" : "four-knights"],
    [["ponziani"], side === "black" ? "two-knights-e5-defense" : "ponziani-opening"],
    [["bishop's opening", "bishops opening"], side === "black" ? "two-knights-e5-defense" : "bishops-opening"],
    [["center game", "king's pawn", "kings pawn", "wayward queen", "leonardis"], side === "black" ? "two-knights-e5-defense" : "italian-game"],
    [["van't kruijs", "van t kruijs", "hungarian opening", "irregular"], "anti-flank-irregular"],
    [["london"], side === "black" ? "anti-flank-irregular" : "london-system"],
    [["jobava"], side === "black" ? "anti-flank-irregular" : "jobava-london"],
    [["zukertort", "queen's pawn", "queens pawn"], side === "black" ? "anti-flank-irregular" : "london-system"],
    [["queen's gambit declined", "queens gambit declined", "qgd"], side === "black" ? "queens-gambit-declined" : "queens-gambit"],
    [["queen's gambit", "queens gambit"], side === "black" ? "queens-gambit-declined" : "queens-gambit"],
    [["catalan"], side === "black" ? "queens-gambit-declined" : "catalan-opening"],
    [["trompowsky"], side === "black" ? "anti-flank-irregular" : "trompowsky-attack"],
    [["colle"], side === "black" ? "anti-flank-irregular" : "colle-system"],
    [["english opening"], side === "black" ? "anti-flank-irregular" : "english-opening"],
    [["reti", "réti"], side === "black" ? "anti-flank-irregular" : "reti-opening"],
    [["bird"], side === "black" ? "anti-flank-irregular" : "birds-opening"],
    [["larsen", "nimzowitsch-larsen"], side === "black" ? "anti-flank-irregular" : "nimzowitsch-larsen"],
    [["caro-kann", "caro kann"], side === "white" ? "anti-caro-kann" : "caro-kann-defense"],
    [["scandinavian"], side === "white" ? "italian-game" : "scandinavian-defense"],
    [["philidor"], side === "white" ? "scotch-game" : "two-knights-e5-defense"],
    [["french"], side === "white" ? "anti-french-advance" : "french-defense"],
    [["accelerated dragon"], side === "white" ? "sicilian-alapin" : "sicilian-accelerated-dragon"],
    [["dragon"], side === "white" ? "sicilian-alapin" : "sicilian-dragon"],
    [["najdorf"], side === "white" ? "sicilian-alapin" : "sicilian-najdorf"],
    [["alapin"], "sicilian-alapin"],
    [["smith-morra"], "smith-morra-gambit"],
    [["grand prix"], "grand-prix-attack"],
    [["closed sicilian"], "closed-sicilian"],
    [["sicilian"], side === "white" ? "sicilian-alapin" : "sicilian-accelerated-dragon"],
    [["petrov", "russian"], side === "white" ? "italian-game" : "petrovs-defense"],
    [["pirc", "modern defense"], side === "white" ? "italian-game" : "pirc-modern-defense"],
    [["alekhine"], side === "white" ? "vienna-game" : "alekhines-defense"],
    [["stafford"], side === "white" ? "italian-game" : "stafford-gambit"],
    [["king's indian", "indian game"], side === "white" ? "london-system" : "kings-indian-defense"],
    [["slav"], side === "white" ? "queens-gambit" : "slav-defense"],
    [["nimzo-indian"], side === "white" ? "queens-gambit" : "nimzo-indian-defense"],
    [["grunfeld", "grünfeld"], side === "white" ? "queens-gambit" : "grunfeld-defense"],
    [["dutch"], side === "white" ? "london-system" : "dutch-defense"],
    [["benko", "benoni", "budapest"], side === "white" ? "london-system" : "benoni-benko"],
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
