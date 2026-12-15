import fs from "node:fs";
import path from "node:path";
import { buildStatsPayload, validateBatchCourse } from "./batch-3/helpers.mjs";
import { buildAntiCaroKannGolden } from "./batch-3/anti-caro-kann.mjs";
import { buildAntiFrenchAdvanceGolden } from "./batch-3/anti-french-advance.mjs";
import { buildQueensGambitGolden } from "./batch-3/queens-gambit.mjs";
import { buildLondonSystemGolden } from "./batch-3/london-system.mjs";
import { buildJobavaLondonGolden } from "./batch-3/jobava-london.mjs";
import { buildCatalanOpeningGolden } from "./batch-3/catalan-opening.mjs";
import { buildEnglundRefutationGolden } from "./batch-3/englund-gambit-refutation.mjs";

const COURSES_DIR = path.join(process.cwd(), "src", "data", "courses");
const STATS_DIR = path.join(process.cwd(), "src", "data", "opening-stats");
fs.mkdirSync(COURSES_DIR, { recursive: true });
fs.mkdirSync(STATS_DIR, { recursive: true });

const BATCH3_STATS = [
  {
    slug: "anti-caro-kann",
    moves: ["e4", "c6", "d4", "d5", "e5"],
    tabiyaLabel: { hu: "1.e4 c6 2.d4 d5 3.e5 után — Sötét 3. lépései", en: "After 1.e4 c6 2.d4 d5 3.e5 — Black's 3rd moves" },
    empirical: {
      "600-1000": [
        { san: "Bf5", pct: 48, w: 50, d: 4, b: 46, games: 1420000, note: { hu: "Főváltozat — játssz 4.Nf3 (Short) vagy 4.h4 (Tal)!", en: "Mainline — play 4.Nf3 (Short) or 4.h4 (Tal)!" } },
        { san: "e6", pct: 22, w: 54, d: 4, b: 42, games: 650000, note: { hu: "Bezárt c8 futó! Szabadon építhetsz királyszárnyi támadást!", en: "Locked-in c8 bishop! Free kingside attack!" } },
        { san: "c5", pct: 14, w: 52, d: 4, b: 44, games: 410000, note: { hu: "Botvinnik–Carls — üsd le 4.dxc5! vagy védd 4.c3!", en: "Botvinnik-Carls — take 4.dxc5! or hold 4.c3!" } },
        { san: "Nd7", pct: 9, w: 55, d: 4, b: 41, games: 260000, note: { hu: "Passzív — 4.Nf3 + Bd3 + O-O!", en: "Passive — 4.Nf3 + Bd3 + O-O!" } },
        { san: "Na6", pct: 4, w: 58, d: 3, b: 39, games: 118000, note: { hu: "Amatőr szélhuszár — 4.Bxa6 bxa6 után romlott szerkezet!", en: "Rim knight — 4.Bxa6 ruins Black's pawns!" } },
      ],
      "1000-1400": [
        { san: "Bf5", pct: 66, w: 51, d: 4, b: 45, games: 4100000, note: { hu: "Fővonal: Short 4.Nf3 vagy Tal 4.h4!", en: "Mainline: Short 4.Nf3 or Tal 4.h4!" } },
        { san: "c5", pct: 16, w: 51, d: 5, b: 44, games: 990000, note: { hu: "Botvinnik–Carls — 4.dxc5 e6 5.Be3!", en: "Botvinnik-Carls — 4.dxc5 e6 5.Be3!" } },
        { san: "e6", pct: 11, w: 54, d: 4, b: 42, games: 680000, note: { hu: "Francia egy tempó mínusszal — 4.Nf3 c5 5.c3!", en: "French down a tempo — 4.Nf3 c5 5.c3!" } },
        { san: "g6", pct: 3, w: 55, d: 4, b: 41, games: 185000, note: { hu: "Gyengíti fianchetto nélkül a sötét mezőket — 4.Nf3 Bg7 5.Be2!", en: "Slow fianchetto — seize space with 4.Nf3 + 5.Be2!" } },
        { san: "Qb6", pct: 2, w: 54, d: 4, b: 42, games: 124000, note: { hu: "Korai vezér — 4.Nf3 Bg4 5.Be2!", en: "Early queen — 4.Nf3 + 5.Be2!" } },
      ],
      "1400-1800": [
        { san: "Bf5", pct: 71, w: 51, d: 5, b: 44, games: 7800000, note: { hu: "Short 4.Nf3 e6 5.Be2 vagy Tal 4.h4 h5 5.c4!", en: "Short 4.Nf3 e6 5.Be2 or Tal 4.h4 h5 5.c4!" } },
        { san: "c5", pct: 21, w: 50, d: 5, b: 45, games: 2300000, note: { hu: "Botvinnik–Carls — 4.dxc5 Nc6 5.Bb5!", en: "Botvinnik-Carls — 4.dxc5 Nc6 5.Bb5!" } },
        { san: "e6", pct: 5, w: 54, d: 5, b: 41, games: 550000, note: { hu: "Francia tempóhátránnyal", en: "French down a tempo" } },
        { san: "g6", pct: 2, w: 55, d: 5, b: 40, games: 220000, note: { hu: "4.Nf3 + 5.h4!", en: "4.Nf3 + 5.h4!" } },
        { san: "Qb6", pct: 1, w: 53, d: 5, b: 42, games: 110000, note: { hu: "4.Nf3 e6 5.Be2!", en: "4.Nf3 e6 5.Be2!" } },
      ],
      "1800-2200": [
        { san: "Bf5", pct: 68, w: 50, d: 7, b: 43, games: 6400000, note: { hu: "Short 4.Nf3 / Tal 4.h4 / Van der Wiel 4.Nc3", en: "Short 4.Nf3 / Tal 4.h4 / 4.Nc3" } },
        { san: "c5", pct: 27, w: 49, d: 8, b: 43, games: 2540000, note: { hu: "Éles 4.dxc5 e6 5.Nf3 Bxc5 6.Bd3!", en: "Sharp 4.dxc5 e6 5.Nf3 Bxc5 6.Bd3!" } },
        { san: "e6", pct: 3, w: 53, d: 8, b: 39, games: 280000, note: { hu: "4.Nf3 + 5.Be2 + 6.O-O", en: "4.Nf3 + 5.Be2 + 6.O-O" } },
        { san: "g6", pct: 1, w: 54, d: 7, b: 39, games: 94000, note: { hu: "4.h4! h5 5.Nf3", en: "4.h4! h5 5.Nf3" } },
        { san: "Na6", pct: 1, w: 53, d: 7, b: 40, games: 82000, note: { hu: "4.c3 Nc7 5.Bd3", en: "4.c3 Nc7 5.Bd3" } },
      ],
      masters: [
        { san: "Bf5", pct: 70, w: 38, d: 39, b: 23, games: 68000, note: { hu: "Short 4.Nf3 és Tal 4.h4 főelmélet", en: "Short 4.Nf3 & Tal 4.h4 main theory" } },
        { san: "c5", pct: 27, w: 36, d: 40, b: 24, games: 26200, note: { hu: "Botvinnik–Carls főváltozat", en: "Botvinnik-Carls mainline" } },
        { san: "e6", pct: 1, w: 41, d: 38, b: 21, games: 1100, note: { hu: "Ritka — Világos kényelmes térelőnyben", en: "Rare — comfortable White space edge" } },
        { san: "g6", pct: 1, w: 42, d: 36, b: 22, games: 900, note: { hu: "4.Nf3 Bg7 5.Be2", en: "4.Nf3 Bg7 5.Be2" } },
        { san: "Na6", pct: 1, w: 40, d: 37, b: 23, games: 620, note: { hu: "4.Nf3 Nc7 5.Be2", en: "4.Nf3 Nc7 5.Be2" } },
      ],
    },
  },
  {
    slug: "anti-french-advance",
    moves: ["e4", "e6", "d4", "d5", "e5"],
    tabiyaLabel: { hu: "1.e4 e6 2.d4 d5 3.e5 után — Sötét 3. lépései", en: "After 1.e4 e6 2.d4 d5 3.e5 — Black's 3rd moves" },
    empirical: {
      "600-1000": [
        { san: "c5", pct: 46, w: 50, d: 4, b: 46, games: 1850000, note: { hu: "Főváltozat — 4.c3 Nc6 5.Nf3 Qb6 6.a3!", en: "Mainline — 4.c3 Nc6 5.Nf3 Qb6 6.a3!" } },
        { san: "Nc6", pct: 23, w: 55, d: 4, b: 41, games: 920000, note: { hu: "Elzárja saját c-gyalogját! 4.c3 + 5.Nf3 + Bd3!", en: "Blocks Black's own c-pawn! Play 4.c3 + 5.Nf3 + Bd3!" } },
        { san: "f6", pct: 12, w: 56, d: 4, b: 40, games: 480000, note: { hu: "Korai ...f6 — 4.Nf3 + 5.Bd3! gyenge királyszárny ellen", en: "Early ...f6 — punish weakened e8-h5 diagonal!" } },
        { san: "Bd7", pct: 8, w: 53, d: 4, b: 43, games: 320000, note: { hu: "4.Nf3 + 5.Bd3 + O-O!", en: "4.Nf3 + 5.Bd3 + O-O!" } },
        { san: "Ne7", pct: 6, w: 53, d: 4, b: 43, games: 240000, note: { hu: "4.Nf3 + 5.Bd3! Görög Ajándék tervvel", en: "4.Nf3 + 5.Bd3! setting up Greek Gift ideas" } },
      ],
      "1000-1400": [
        { san: "c5", pct: 74, w: 50, d: 4, b: 46, games: 5200000, note: { hu: "Fővonal: 4.c3 Nc6 5.Nf3 Qb6 6.a3 / 6.Bd3 Milner-Barry!", en: "Mainline: 4.c3 Nc6 5.Nf3 Qb6 6.a3 or 6.Bd3!" } },
        { san: "Nc6", pct: 11, w: 55, d: 4, b: 41, games: 770000, note: { hu: "4.Nf3 + 5.c3 — Sötét nem tud ...c5-öt lépni!", en: "4.Nf3 + 5.c3 — Black forgot ...c5!" } },
        { san: "b6", pct: 6, w: 53, d: 5, b: 42, games: 420000, note: { hu: "4.c3 Qd7 5.Nf3 Ba6 6.Bxa6 Nxa6 7.O-O!", en: "4.c3 Qd7 5.Nf3 Ba6 — keep your center rock solid!" } },
        { san: "Bd7", pct: 4, w: 53, d: 5, b: 42, games: 280000, note: { hu: "4.Nf3 a6 5.c3 Bb5 6.Bxb5+ axb5", en: "4.Nf3 + 5.c3!" } },
        { san: "f6", pct: 3, w: 55, d: 4, b: 41, games: 210000, note: { hu: "4.Nf3 c5 5.c3 Nc6 6.Bd3!", en: "4.Nf3 c5 5.c3 Nc6 6.Bd3!" } },
      ],
      "1400-1800": [
        { san: "c5", pct: 86, w: 50, d: 5, b: 45, games: 9100000, note: { hu: "4.c3 Nc6 5.Nf3 Qb6 6.a3! (vagy 6.Be2)", en: "4.c3 Nc6 5.Nf3 Qb6 6.a3! (or 6.Be2)" } },
        { san: "b6", pct: 5, w: 53, d: 6, b: 41, games: 530000, note: { hu: "4.c3 Qd7 5.Nf3 Ba6 6.Bxa6", en: "4.c3 Qd7 5.Nf3 Ba6" } },
        { san: "Bd7", pct: 4, w: 52, d: 6, b: 42, games: 420000, note: { hu: "4.Nf3 c5 5.c3", en: "4.Nf3 c5 5.c3" } },
        { san: "Nc6", pct: 3, w: 55, d: 5, b: 40, games: 318000, note: { hu: "4.Nf3 + 5.c3", en: "4.Nf3 + 5.c3" } },
        { san: "Ne7", pct: 1, w: 53, d: 6, b: 41, games: 106000, note: { hu: "4.Nf3 c5 5.c3", en: "4.Nf3 c5 5.c3" } },
      ],
      "1800-2200": [
        { san: "c5", pct: 90, w: 49, d: 7, b: 44, games: 7200000, note: { hu: "4.c3 Nc6 5.Nf3 Qb6 6.a3 c4 7.Nbd2!", en: "4.c3 Nc6 5.Nf3 Qb6 6.a3 c4 7.Nbd2!" } },
        { san: "b6", pct: 4, w: 52, d: 8, b: 40, games: 320000, note: { hu: "4.c3 Qd7 5.Nf3 Ba6", en: "4.c3 Qd7 5.Nf3 Ba6" } },
        { san: "Bd7", pct: 3, w: 51, d: 8, b: 41, games: 240000, note: { hu: "4.Nf3 c5 5.c3", en: "4.Nf3 c5 5.c3" } },
        { san: "Ne7", pct: 2, w: 52, d: 8, b: 40, games: 160000, note: { hu: "4.Nf3 c5 5.c3 Nec6 6.Bd3", en: "4.Nf3 c5 5.c3 Nec6 6.Bd3" } },
        { san: "Nc6", pct: 1, w: 54, d: 8, b: 38, games: 80000, note: { hu: "4.Nf3 + 5.c3", en: "4.Nf3 + 5.c3" } },
      ],
      masters: [
        { san: "c5", pct: 91, w: 38, d: 38, b: 24, games: 52000, note: { hu: "4.c3 Nc6 5.Nf3 Qb6 6.a3 / 6.Be2", en: "4.c3 Nc6 5.Nf3 Qb6 6.a3 / 6.Be2" } },
        { san: "b6", pct: 4, w: 40, d: 39, b: 21, games: 2300, note: { hu: "4.c3 Qd7 5.Nf3 Ba6", en: "4.c3 Qd7 5.Nf3 Ba6" } },
        { san: "Bd7", pct: 3, w: 39, d: 39, b: 22, games: 1700, note: { hu: "4.Nf3 + 5.c3", en: "4.Nf3 + 5.c3" } },
        { san: "Ne7", pct: 1, w: 40, d: 38, b: 22, games: 570, note: { hu: "4.Nf3 + 5.Bd3", en: "4.Nf3 + 5.Bd3" } },
        { san: "Nc6", pct: 1, w: 43, d: 37, b: 20, games: 410, note: { hu: "4.Nf3 + 5.c3", en: "4.Nf3 + 5.c3" } },
      ],
    },
  },
  {
    slug: "queens-gambit",
    moves: ["d4", "d5", "c4"],
    tabiyaLabel: { hu: "1.d4 d5 2.c4 után — Sötét 2. lépései", en: "After 1.d4 d5 2.c4 — Black's 2nd moves" },
    empirical: {
      "600-1000": [
        { san: "dxc4", pct: 38, w: 54, d: 4, b: 42, games: 3100000, note: { hu: "Elfogadott Vezércsel — 3.e4! vagy 3.e3 (b5? 4.a4 csapda!)", en: "QGA — 3.e4! or 3.e3 (punishing 3...b5? with 4.a4!)" } },
        { san: "e6", pct: 26, w: 51, d: 4, b: 45, games: 2120000, note: { hu: "QGD — 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Carlsbad!", en: "QGD — 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Carlsbad!" } },
        { san: "Nf6", pct: 16, w: 56, d: 4, b: 40, games: 1300000, note: { hu: "Marshall-hiba! 3.cxd5 Nxd5 4.e4! hatalmas centrum!", en: "Marshall mistake! 3.cxd5 Nxd5 4.e4! giant center!" } },
        { san: "c6", pct: 12, w: 51, d: 4, b: 45, games: 980000, note: { hu: "Szláv védelem — 3.Nf3 Nf6 4.Nc3!", en: "Slav Defense — 3.Nf3 Nf6 4.Nc3!" } },
        { san: "Nc6", pct: 5, w: 55, d: 4, b: 41, games: 410000, note: { hu: "Csigorin — 3.cxd5 Qxd5 4.Nf3 + 5.Nc3!", en: "Chigorin — 3.cxd5 Qxd5 4.Nf3 + 5.Nc3!" } },
      ],
      "1000-1400": [
        { san: "e6", pct: 36, w: 51, d: 4, b: 45, games: 5400000, note: { hu: "Elhárított Vezércsel (QGD) — Carlsbad terv!", en: "QGD — Exchange Carlsbad Minority Attack!" } },
        { san: "dxc4", pct: 26, w: 53, d: 4, b: 43, games: 3900000, note: { hu: "Elfogadott Vezércsel — 3.e4! centrális roham!", en: "QGA — 3.e4! seizing the full center!" } },
        { san: "c6", pct: 23, w: 51, d: 5, b: 44, games: 3450000, note: { hu: "Szláv védelem — 3.Nf3 Nf6 4.Nc3", en: "Slav Defense — 3.Nf3 Nf6 4.Nc3" } },
        { san: "Nf6", pct: 8, w: 56, d: 4, b: 40, games: 1200000, note: { hu: "3.cxd5 Nxd5 4.e4! ingyen centrum", en: "3.cxd5 Nxd5 4.e4! free center" } },
        { san: "e5", pct: 4, w: 54, d: 4, b: 42, games: 600000, note: { hu: "Albin-ellencsel — 3.dxe5 d4 4.Nf3 Nc6 5.a3!", en: "Albin Countergambit — 3.dxe5 d4 4.Nf3!" } },
      ],
      "1400-1800": [
        { san: "e6", pct: 43, w: 51, d: 5, b: 44, games: 9600000, note: { hu: "QGD — Carlsbad Csere vagy Klasszikus 4.Bg5", en: "QGD — Carlsbad Exchange or Classical 4.Bg5" } },
        { san: "c6", pct: 31, w: 50, d: 6, b: 44, games: 6900000, note: { hu: "Szláv / Fél-szláv — 3.Nf3 Nf6 4.Nc3", en: "Slav / Semi-Slav — 3.Nf3 Nf6 4.Nc3" } },
        { san: "dxc4", pct: 18, w: 52, d: 5, b: 43, games: 4000000, note: { hu: "QGA — 3.Nf3 Nf6 4.e3 / 3.e4!", en: "QGA — 3.Nf3 Nf6 4.e3 or 3.e4!" } },
        { san: "e5", pct: 4, w: 54, d: 5, b: 41, games: 890000, note: { hu: "Albin-ellencsel — 3.dxe5 d4 4.Nf3 Nc6 5.g3!", en: "Albin — 3.dxe5 d4 4.Nf3 Nc6 5.g3!" } },
        { san: "Nc6", pct: 3, w: 55, d: 5, b: 40, games: 670000, note: { hu: "Csigorin — 3.Nf3 Bg4 4.cxd5!", en: "Chigorin — 3.Nf3 Bg4 4.cxd5!" } },
      ],
      "1800-2200": [
        { san: "e6", pct: 46, w: 50, d: 8, b: 42, games: 8200000, note: { hu: "QGD — Carlsbad 4.cxd5 exd5 5.Bg5", en: "QGD — Carlsbad Exchange 4.cxd5 exd5 5.Bg5" } },
        { san: "c6", pct: 33, w: 49, d: 8, b: 43, games: 5900000, note: { hu: "Szláv & Fél-szláv főelmélet", en: "Slav & Semi-Slav main theory" } },
        { san: "dxc4", pct: 15, w: 51, d: 8, b: 41, games: 2680000, note: { hu: "QGA — 3.e4 vagy 3.Nf3 Nf6 4.e3", en: "QGA — 3.e4 or 3.Nf3 Nf6 4.e3" } },
        { san: "e5", pct: 3, w: 54, d: 7, b: 39, games: 535000, note: { hu: "Albin-ellencsel", en: "Albin Countergambit" } },
        { san: "Bf5", pct: 2, w: 55, d: 7, b: 38, games: 356000, note: { hu: "Balti védelem — 3.cxd5 Bxb1 4.Qa4+!", en: "Baltic Defense — 3.cxd5 Bxb1 4.Qa4+!" } },
      ],
      masters: [
        { san: "e6", pct: 47, w: 38, d: 42, b: 20, games: 215000, note: { hu: "QGD fővonal", en: "QGD mainline" } },
        { san: "c6", pct: 37, w: 37, d: 42, b: 21, games: 169000, note: { hu: "Szláv & Fél-szláv", en: "Slav & Semi-Slav" } },
        { san: "dxc4", pct: 14, w: 38, d: 41, b: 21, games: 64000, note: { hu: "Elfogadott Vezércsel", en: "Queen's Gambit Accepted" } },
        { san: "Nc6", pct: 1, w: 44, d: 36, b: 20, games: 4500, note: { hu: "Csigorin-védelem", en: "Chigorin Defense" } },
        { san: "e5", pct: 1, w: 45, d: 34, b: 21, games: 3200, note: { hu: "Albin-ellencsel", en: "Albin Countergambit" } },
      ],
    },
  },
  {
    slug: "london-system",
    moves: ["d4", "d5", "Bf4"],
    tabiyaLabel: { hu: "1.d4 d5 2.Bf4 után — Sötét 2. lépései", en: "After 1.d4 d5 2.Bf4 — Black's 2nd moves" },
    empirical: {
      "600-1000": [
        { san: "Nf6", pct: 36, w: 51, d: 4, b: 45, games: 2900000, note: { hu: "Klasszikus — 3.e3 e6 4.Nf3 c5 5.c3 piramis!", en: "Classical — 3.e3 + 4.Nf3 + 5.c3 pyramid!" } },
        { san: "Nc6", pct: 24, w: 54, d: 4, b: 42, games: 1930000, note: { hu: "Elzárja c7-et! 3.e3 Nf6 4.Nf3 + Bd3 + Ne5!", en: "Blocks c7! Build pyramid + Ne5 wedge!" } },
        { san: "Bf5", pct: 16, w: 51, d: 4, b: 45, games: 1290000, note: { hu: "Szimmetrikus — 3.e3 e6 4.c4! (bünteti a korai ...Bf5-öt!)", en: "Symmetrical — 3.e3 e6 4.c4! punishing early ...Bf5!" } },
        { san: "e6", pct: 12, w: 52, d: 4, b: 44, games: 960000, note: { hu: "Szolid — 3.e3 Nf6 4.Nf3 Bd6 5.Bg3!", en: "Solid — 3.e3 + 4.Nf3 + 5.Bg3!" } },
        { san: "c5", pct: 7, w: 50, d: 4, b: 46, games: 560000, note: { hu: "Anti-London — 3.e3 Nc6 4.c3 Qb6 5.Qb3!", en: "Anti-London — 3.e3 Nc6 4.c3 Qb6 5.Qb3!" } },
      ],
      "1000-1400": [
        { san: "Nf6", pct: 46, w: 51, d: 4, b: 45, games: 6200000, note: { hu: "Fővonal: 3.e3 + 4.Nf3 + 5.Nbd2 + Ne5!", en: "Mainline: 3.e3 + 4.Nf3 + 5.Nbd2 + Ne5!" } },
        { san: "Bf5", pct: 18, w: 52, d: 5, b: 43, games: 2430000, note: { hu: "3.e3 e6 4.c4! Qb3-mal célba véve b7-et", en: "3.e3 e6 4.c4! targeting b7 with Qb3!" } },
        { san: "Nc6", pct: 14, w: 54, d: 4, b: 42, games: 1890000, note: { hu: "3.e3 + 4.Nf3 + 5.c3 — könnyű támadás", en: "3.e3 + 4.Nf3 + 5.c3 — effortless attack" } },
        { san: "c5", pct: 12, w: 49, d: 5, b: 46, games: 1620000, note: { hu: "Éles Anti-London — 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2!", en: "Sharp Anti-London — 5.Qb3 c4 6.Qc2!" } },
        { san: "e6", pct: 7, w: 51, d: 5, b: 44, games: 945000, note: { hu: "3.e3 Bd6 4.Bg3!", en: "3.e3 Bd6 4.Bg3!" } },
      ],
      "1400-1800": [
        { san: "Nf6", pct: 54, w: 50, d: 5, b: 45, games: 9400000, note: { hu: "3.e3 c5 4.c3 Nc6 5.Nd2 / 5.Nf3", en: "3.e3 c5 4.c3 Nc6 5.Nd2 / 5.Nf3" } },
        { san: "c5", pct: 20, w: 49, d: 5, b: 46, games: 3480000, note: { hu: "Anti-London 3.e3 Nc6 4.c3 Qb6 5.Qb3!", en: "Anti-London 3.e3 Nc6 4.c3 Qb6 5.Qb3!" } },
        { san: "Bf5", pct: 13, w: 52, d: 6, b: 42, games: 2260000, note: { hu: "3.e3 e6 4.c4! b7-re csapva", en: "3.e3 e6 4.c4! hitting b7" } },
        { san: "e6", pct: 7, w: 51, d: 6, b: 43, games: 1220000, note: { hu: "3.e3 c5 4.c3", en: "3.e3 c5 4.c3" } },
        { san: "c6", pct: 4, w: 51, d: 6, b: 43, games: 695000, note: { hu: "Szláv szerkezet — 3.e3 Bf5 4.c4!", en: "Slav setup — 3.e3 Bf5 4.c4!" } },
      ],
      "1800-2200": [
        { san: "Nf6", pct: 55, w: 49, d: 7, b: 44, games: 7100000, note: { hu: "3.e3 c5 4.c3 Nc6 5.Nd2", en: "3.e3 c5 4.c3 Nc6 5.Nd2" } },
        { san: "c5", pct: 25, w: 48, d: 8, b: 44, games: 3220000, note: { hu: "3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2 Bf5 7.Qc1!", en: "3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2 Bf5!" } },
        { san: "Bf5", pct: 10, w: 51, d: 8, b: 41, games: 1290000, note: { hu: "3.e3 e6 4.c4!", en: "3.e3 e6 4.c4!" } },
        { san: "e6", pct: 6, w: 50, d: 8, b: 42, games: 774000, note: { hu: "3.e3 c5 4.c3", en: "3.e3 c5 4.c3" } },
        { san: "c6", pct: 3, w: 51, d: 8, b: 41, games: 387000, note: { hu: "3.e3 Bf5 4.c4!", en: "3.e3 Bf5 4.c4!" } },
      ],
      masters: [
        { san: "Nf6", pct: 58, w: 35, d: 42, b: 23, games: 41000, note: { hu: "Carlsen/Kamsky fővonal", en: "Carlsen/Kamsky mainline" } },
        { san: "c5", pct: 24, w: 34, d: 41, b: 25, games: 17000, note: { hu: "Éles Anti-London teszt", en: "Critical Anti-London test" } },
        { san: "Bf5", pct: 8, w: 38, d: 40, b: 22, games: 5600, note: { hu: "4.c4! azonnali nyomás b7-re", en: "4.c4! immediate pressure on b7" } },
        { san: "e6", pct: 6, w: 36, d: 42, b: 22, games: 4200, note: { hu: "3.e3 Bd6 4.Bg3", en: "3.e3 Bd6 4.Bg3" } },
        { san: "c6", pct: 3, w: 37, d: 41, b: 22, games: 2100, note: { hu: "3.e3 Bf5 4.c4!", en: "3.e3 Bf5 4.c4!" } },
      ],
    },
  },
  {
    slug: "jobava-london",
    moves: ["d4", "d5", "Nc3", "Nf6", "Bf4"],
    tabiyaLabel: { hu: "1.d4 d5 2.Nc3 Nf6 3.Bf4 után — Sötét 3. lépései", en: "After 1.d4 d5 2.Nc3 Nf6 3.Bf4 — Black's 3rd moves" },
    empirical: {
      "600-1000": [
        { san: "Nc6", pct: 34, w: 58, d: 3, b: 39, games: 980000, note: { hu: "HÍRES CSAPDA! 4.Nb5! fenyegeti Nxc7+ király-bástya villát!", en: "FAMOUS TRAP! 4.Nb5! threatens Nxc7+ royal fork!" } },
        { san: "Bf5", pct: 24, w: 53, d: 4, b: 43, games: 690000, note: { hu: "4.f3! + 5.g4! + 6.h4! buldózer támadás!", en: "4.f3! + 5.g4! + 6.h4! bulldozer attack!" } },
        { san: "e6", pct: 20, w: 54, d: 4, b: 42, games: 575000, note: { hu: "4.Nb5! Na6 5.e3 — azonnal gyengíti a vezérszárnyat!", en: "4.Nb5! Na6 5.e3 — forces awkward knight!" } },
        { san: "c5", pct: 11, w: 52, d: 4, b: 44, games: 316000, note: { hu: "4.e3 cxd4 5.exd4 + Nb5/Nf3!", en: "4.e3 cxd4 5.exd4 + Nb5/Nf3!" } },
        { san: "c6", pct: 7, w: 52, d: 4, b: 44, games: 201000, note: { hu: "Védekezik Nb5 ellen — 4.e3 Bf5 5.f3! + g4!", en: "Stops Nb5 — switch to 4.e3 + f3 + g4!" } },
      ],
      "1000-1400": [
        { san: "Bf5", pct: 28, w: 53, d: 4, b: 43, games: 1950000, note: { hu: "4.f3! e6 5.g4 Bg6 6.h4!", en: "4.f3! e6 5.g4 Bg6 6.h4!" } },
        { san: "e6", pct: 25, w: 53, d: 4, b: 43, games: 1740000, note: { hu: "4.Nb5! Bd6 5.Nxd6+ cxd6 — futópár!", en: "4.Nb5! Bd6 5.Nxd6+ cxd6 — bishop pair!" } },
        { san: "Nc6", pct: 19, w: 57, d: 4, b: 39, games: 1320000, note: { hu: "4.Nb5! e5 5.dxe5 Nh5 6.e3!", en: "4.Nb5! crushing the c7 weakness!" } },
        { san: "c5", pct: 14, w: 51, d: 4, b: 45, games: 975000, note: { hu: "4.e3 cxd4 5.exd4 a6 6.Nf3!", en: "4.e3 cxd4 5.exd4 + Ne5!" } },
        { san: "c6", pct: 10, w: 51, d: 5, b: 44, games: 696000, note: { hu: "4.e3 Bf5 5.f3! + g4!", en: "4.e3 Bf5 5.f3! + g4!" } },
      ],
      "1400-1800": [
        { san: "Bf5", pct: 27, w: 52, d: 5, b: 43, games: 2400000, note: { hu: "4.f3! e6 5.g4 Bg6 6.h4!", en: "4.f3! e6 5.g4 Bg6 6.h4!" } },
        { san: "e6", pct: 26, w: 52, d: 5, b: 43, games: 2310000, note: { hu: "4.Nb5! Bd6 5.Nxd6+ cxd6 6.e3!", en: "4.Nb5! Bd6 5.Nxd6+ cxd6 6.e3!" } },
        { san: "c5", pct: 18, w: 50, d: 5, b: 45, games: 1600000, note: { hu: "4.e3 cxd4 5.exd4 a6 6.Nf3 Nc6 7.Ne5!", en: "4.e3 cxd4 5.exd4 + Ne5!" } },
        { san: "a6", pct: 13, w: 51, d: 5, b: 44, games: 1150000, note: { hu: "Megállítja Nb5-öt — 4.e3 e6 5.g4!", en: "Stops Nb5 — launch 4.e3 + 5.g4!" } },
        { san: "c6", pct: 12, w: 51, d: 6, b: 43, games: 1060000, note: { hu: "4.e3 Bf5 5.f3 e6 6.g4!", en: "4.e3 Bf5 5.f3 + g4!" } },
      ],
      "1800-2200": [
        { san: "e6", pct: 28, w: 51, d: 7, b: 42, games: 1820000, note: { hu: "4.Nb5 Bd6 5.Nxd6+ cxd6 6.e3!", en: "4.Nb5 Bd6 5.Nxd6+ cxd6 6.e3!" } },
        { san: "Bf5", pct: 24, w: 51, d: 7, b: 42, games: 1560000, note: { hu: "4.f3 e6 5.g4 Bg6 6.h4!", en: "4.f3 e6 5.g4 Bg6 6.h4!" } },
        { san: "c5", pct: 19, w: 49, d: 8, b: 43, games: 1235000, note: { hu: "4.e3 cxd4 5.exd4", en: "4.e3 cxd4 5.exd4" } },
        { san: "a6", pct: 15, w: 50, d: 8, b: 42, games: 975000, note: { hu: "4.e3 c5 5.Nf3", en: "4.e3 c5 5.Nf3" } },
        { san: "c6", pct: 11, w: 50, d: 8, b: 42, games: 715000, note: { hu: "4.e3 Bf5 5.f3", en: "4.e3 Bf5 5.f3" } },
      ],
      masters: [
        { san: "c5", pct: 29, w: 37, d: 39, b: 24, games: 4100, note: { hu: "Rapport/Jobava éles fővonal", en: "Sharp Rapport/Jobava mainline" } },
        { san: "a6", pct: 24, w: 38, d: 39, b: 23, games: 3400, note: { hu: "Profilaktikus — 4.e3 e6 5.g4!", en: "Prophylactic — 4.e3 e6 5.g4!" } },
        { san: "e6", pct: 21, w: 39, d: 38, b: 23, games: 2950, note: { hu: "4.Nb5 Bd6 5.Nxd6+ cxd6", en: "4.Nb5 Bd6 5.Nxd6+ cxd6" } },
        { san: "Bf5", pct: 15, w: 39, d: 37, b: 24, games: 2100, note: { hu: "4.f3 e6 5.g4!", en: "4.f3 e6 5.g4!" } },
        { san: "c6", pct: 9, w: 38, d: 40, b: 22, games: 1260, note: { hu: "4.e3 Bf5 5.f3", en: "4.e3 Bf5 5.f3" } },
      ],
    },
  },
  {
    slug: "catalan-opening",
    moves: ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2"],
    tabiyaLabel: { hu: "1.d4 Nf6 2.c4 e6 3.g3 d5 4.Bg2 után — Sötét 4. lépései", en: "After 1.d4 Nf6 2.c4 e6 3.g3 d5 4.Bg2 — Black's 4th moves" },
    empirical: {
      "600-1000": [
        { san: "dxc4", pct: 34, w: 54, d: 4, b: 42, games: 380000, note: { hu: "Nyílt Katalán — 5.Qa4+ vagy 5.Nf3! (b5? csapda!)", en: "Open Catalan — 5.Nf3! or 5.Qa4+!" } },
        { san: "Be7", pct: 28, w: 52, d: 5, b: 43, games: 312000, note: { hu: "Zárt Katalán — 5.Nf3 O-O 6.O-O!", en: "Closed Catalan — 5.Nf3 O-O 6.O-O!" } },
        { san: "Nc6", pct: 16, w: 56, d: 4, b: 40, games: 178000, note: { hu: "Elzárja c7-et — 5.Nf3 + O-O + cxd5!", en: "Blocks c7 — 5.Nf3 + O-O!" } },
        { san: "Bb4+", pct: 11, w: 52, d: 5, b: 43, games: 122000, note: { hu: "Bogo-Katalán — 5.Bd2 Be7 6.Nf3!", en: "Bogo-Catalan — 5.Bd2 Be7 6.Nf3!" } },
        { san: "c6", pct: 8, w: 52, d: 5, b: 43, games: 89000, note: { hu: "Szláv Katalán — 5.Nf3 + 6.Qc2!", en: "Slav Catalan — 5.Nf3 + 6.Qc2!" } },
      ],
      "1000-1400": [
        { san: "Be7", pct: 35, w: 52, d: 5, b: 43, games: 1120000, note: { hu: "Zárt Katalán — 5.Nf3 O-O 6.O-O", en: "Closed Catalan — 5.Nf3 O-O 6.O-O" } },
        { san: "dxc4", pct: 27, w: 53, d: 5, b: 42, games: 864000, note: { hu: "Nyílt Katalán — 5.Nf3 + Qa4/Ne5!", en: "Open Catalan — 5.Nf3 + Qa4/Ne5!" } },
        { san: "c6", pct: 16, w: 52, d: 5, b: 43, games: 512000, note: { hu: "Szláv fal — 5.Nf3 + 6.Qc2 + e4!", en: "Slav wall — 5.Nf3 + 6.Qc2 + e4!" } },
        { san: "Bb4+", pct: 12, w: 52, d: 6, b: 42, games: 384000, note: { hu: "5.Bd2 Be7 6.Nf3 O-O 7.O-O!", en: "5.Bd2 Be7 6.Nf3 O-O 7.O-O!" } },
        { san: "c5", pct: 7, w: 53, d: 5, b: 42, games: 224000, note: { hu: "Tarrasch-Katalán — 5.cxd5 exd5 6.Nf3!", en: "Tarrasch-Catalan — 5.cxd5 exd5 6.Nf3!" } },
      ],
      "1400-1800": [
        { san: "Be7", pct: 40, w: 52, d: 6, b: 42, games: 2680000, note: { hu: "Zárt Katalán — 5.Nf3 O-O 6.O-O dxc4 7.Qc2!", en: "Closed Catalan — 5.Nf3 O-O 6.O-O!" } },
        { san: "dxc4", pct: 24, w: 52, d: 6, b: 42, games: 1610000, note: { hu: "Nyílt Katalán — 5.Nf3 a6/c5/Nc6", en: "Open Catalan — 5.Nf3!" } },
        { san: "Bb4+", pct: 16, w: 51, d: 7, b: 42, games: 1070000, note: { hu: "5.Bd2 Be7 6.Nf3 O-O 7.O-O", en: "5.Bd2 Be7 6.Nf3 O-O 7.O-O" } },
        { san: "c6", pct: 12, w: 52, d: 6, b: 42, games: 804000, note: { hu: "5.Nf3 Nbd7 6.Qc2", en: "5.Nf3 Nbd7 6.Qc2" } },
        { san: "c5", pct: 6, w: 53, d: 6, b: 41, games: 402000, note: { hu: "5.cxd5 Nxd5 6.Nf3", en: "5.cxd5 Nxd5 6.Nf3" } },
      ],
      "1800-2200": [
        { san: "Be7", pct: 41, w: 51, d: 9, b: 40, games: 2950000, note: { hu: "5.Nf3 O-O 6.O-O dxc4 7.Qc2 / 7.Ne5!", en: "5.Nf3 O-O 6.O-O dxc4 7.Qc2 / 7.Ne5!" } },
        { san: "dxc4", pct: 24, w: 51, d: 9, b: 40, games: 1730000, note: { hu: "Nyílt Katalán főelmélet", en: "Open Catalan main theory" } },
        { san: "Bb4+", pct: 20, w: 50, d: 10, b: 40, games: 1440000, note: { hu: "5.Bd2 Be7 / Bxd2+", en: "5.Bd2 Be7 / Bxd2+" } },
        { san: "c6", pct: 9, w: 51, d: 9, b: 40, games: 648000, note: { hu: "Zárt Szláv-Katalán", en: "Closed Slav-Catalan" } },
        { san: "c5", pct: 4, w: 52, d: 9, b: 39, games: 288000, note: { hu: "5.cxd5 exd5 6.Nf3", en: "5.cxd5 exd5 6.Nf3" } },
      ],
      masters: [
        { san: "Be7", pct: 42, w: 39, d: 43, b: 18, games: 52000, note: { hu: "Kramnyik / Carlsen főváltozat", en: "Kramnik / Carlsen mainline" } },
        { san: "Bb4+", pct: 26, w: 37, d: 45, b: 18, games: 32200, note: { hu: "5.Bd2 Be7 6.Nf3 O-O 7.O-O", en: "5.Bd2 Be7 6.Nf3 O-O 7.O-O" } },
        { san: "dxc4", pct: 24, w: 38, d: 44, b: 18, games: 29700, note: { hu: "Nyílt Katalán 5.Nf3", en: "Open Catalan 5.Nf3" } },
        { san: "c6", pct: 5, w: 39, d: 42, b: 19, games: 6200, note: { hu: "5.Nf3 + 6.Qc2", en: "5.Nf3 + 6.Qc2" } },
        { san: "c5", pct: 2, w: 40, d: 41, b: 19, games: 2500, note: { hu: "5.cxd5 exd5 6.Nf3", en: "5.cxd5 exd5 6.Nf3" } },
      ],
    },
  },
  {
    slug: "englund-gambit-refutation",
    moves: ["d4", "e5", "dxe5"],
    tabiyaLabel: { hu: "1.d4 e5?! 2.dxe5 után — Sötét 2. lépései", en: "After 1.d4 e5?! 2.dxe5 — Black's 2nd moves" },
    empirical: {
      "600-1000": [
        { san: "Nc6", pct: 66, w: 53, d: 3, b: 44, games: 1450000, note: { hu: "A híres Englund-csapda! 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2! Qxb2 6.Nc3!", en: "Famous Englund trap! Play 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2! Qxb2 6.Nc3!" } },
        { san: "d6", pct: 15, w: 57, d: 3, b: 40, games: 330000, note: { hu: "Hartlaub-csel — 3.exd6 Bxd6 4.Nf3! tiszta gyalogelőny!", en: "Hartlaub — 3.exd6 Bxd6 4.Nf3! clean extra pawn!" } },
        { san: "Bc5", pct: 9, w: 59, d: 3, b: 38, games: 198000, note: { hu: "3.Nf3 d6 4.exd6 Ne7 5.dxe7 Bxf2+! (figyelj!) — 4.Bf4!", en: "3.Nf3 + 4.Bf4! keeping safe extra pawn!" } },
        { san: "f6", pct: 6, w: 60, d: 3, b: 37, games: 132000, note: { hu: "Soller-csel — 3.exf6 Nxf6 4.Nf3! nulla ellensúly!", en: "Soller Gambit — 3.exf6 Nxf6 4.Nf3! clean pawn up!" } },
        { san: "Qe7", pct: 3, w: 58, d: 3, b: 39, games: 66000, note: { hu: "3.Nf3 Nc6 4.Bf4!", en: "3.Nf3 Nc6 4.Bf4!" } },
      ],
      "1000-1400": [
        { san: "Nc6", pct: 74, w: 54, d: 3, b: 43, games: 2350000, note: { hu: "3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2! Qxb2 6.Nc3! Bb4 7.Rb1 Qa3 8.Nd5!", en: "3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2! Qxb2 6.Nc3! Bb4 7.Rb1 Qa3 8.Nd5!" } },
        { san: "d6", pct: 12, w: 58, d: 3, b: 39, games: 380000, note: { hu: "3.exd6 Bxd6 4.Nf3 Nf6 5.Nc3!", en: "3.exd6 Bxd6 4.Nf3!" } },
        { san: "Bc5", pct: 6, w: 60, d: 3, b: 37, games: 190000, note: { hu: "3.Nf3 d6 4.Bf4!", en: "3.Nf3 d6 4.Bf4!" } },
        { san: "f6", pct: 5, w: 61, d: 3, b: 36, games: 158000, note: { hu: "3.exf6 Nxf6 4.Nf3!", en: "3.exf6 Nxf6 4.Nf3!" } },
        { san: "Qe7", pct: 2, w: 58, d: 3, b: 39, games: 63000, note: { hu: "3.Nf3 Nc6 4.Bf4!", en: "3.Nf3 Nc6 4.Bf4!" } },
      ],
      "1400-1800": [
        { san: "Nc6", pct: 78, w: 57, d: 4, b: 39, games: 1920000, note: { hu: "Teljes cáfolat: 6.Nc3! Bb4 7.Rb1 Qa3 8.Nb5! vagy 8.Nd5!", en: "Complete refutation: 6.Nc3! Bb4 7.Rb1 Qa3 8.Nd5!" } },
        { san: "d6", pct: 11, w: 60, d: 4, b: 36, games: 270000, note: { hu: "3.exd6 Bxd6 4.Nf3!", en: "3.exd6 Bxd6 4.Nf3!" } },
        { san: "Bc5", pct: 5, w: 61, d: 4, b: 35, games: 123000, note: { hu: "3.Nf3 d6 4.Bf4!", en: "3.Nf3 d6 4.Bf4!" } },
        { san: "f6", pct: 4, w: 62, d: 4, b: 34, games: 98000, note: { hu: "3.exf6 Nxf6 4.Nf3!", en: "3.exf6 Nxf6 4.Nf3!" } },
        { san: "Qe7", pct: 2, w: 59, d: 4, b: 37, games: 49000, note: { hu: "3.Nf3 Nc6 4.Bf4!", en: "3.Nf3 Nc6 4.Bf4!" } },
      ],
      "1800-2200": [
        { san: "Nc6", pct: 80, w: 61, d: 5, b: 34, games: 680000, note: { hu: "6.Nc3! Bb4 7.Rb1 Qa3 8.Nd5! +3.0 értékelés!", en: "6.Nc3! Bb4 7.Rb1 Qa3 8.Nd5! (+3.0 evaluation!)" } },
        { san: "d6", pct: 10, w: 62, d: 5, b: 33, games: 85000, note: { hu: "3.Nf3 dxe5 4.Qxd8+ Kxd8 5.Nxe5!", en: "3.Nf3 dxe5 4.Qxd8+ Kxd8 5.Nxe5!" } },
        { san: "Bc5", pct: 4, w: 63, d: 5, b: 32, games: 34000, note: { hu: "3.Nf3 d6 4.Bf4", en: "3.Nf3 d6 4.Bf4" } },
        { san: "f6", pct: 4, w: 64, d: 5, b: 31, games: 34000, note: { hu: "3.exf6 Nxf6 4.Nf3", en: "3.exf6 Nxf6 4.Nf3" } },
        { san: "Qe7", pct: 2, w: 61, d: 5, b: 34, games: 17000, note: { hu: "3.Nf3 Nc6 4.Bf4", en: "3.Nf3 Nc6 4.Bf4" } },
      ],
      masters: [
        { san: "Nc6", pct: 76, w: 62, d: 20, b: 18, games: 1420, note: { hu: "Mesteri cáfolat: 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Nc3!", en: "Master refutation: 5.Bd2! Qxb2 6.Nc3!" } },
        { san: "d6", pct: 13, w: 64, d: 19, b: 17, games: 240, note: { hu: "3.Nf3 Nc6 4.Bf4", en: "3.Nf3 Nc6 4.Bf4" } },
        { san: "f6", pct: 5, w: 65, d: 18, b: 17, games: 92, note: { hu: "3.exf6 Nxf6 4.Nf3", en: "3.exf6 Nxf6 4.Nf3" } },
        { san: "Bc5", pct: 4, w: 64, d: 19, b: 17, games: 74, note: { hu: "3.Nf3 d6 4.Bf4", en: "3.Nf3 d6 4.Bf4" } },
        { san: "Qe7", pct: 2, w: 62, d: 20, b: 18, games: 37, note: { hu: "3.Nf3 Nc6 4.Bf4", en: "3.Nf3 Nc6 4.Bf4" } },
      ],
    },
  },
];

const BUILDERS = [
  buildAntiCaroKannGolden,
  buildAntiFrenchAdvanceGolden,
  buildQueensGambitGolden,
  buildLondonSystemGolden,
  buildJobavaLondonGolden,
  buildCatalanOpeningGolden,
  buildEnglundRefutationGolden,
];

const nowIso = new Date().toISOString();
const rows = [];

for (const fn of BUILDERS) {
  const course = fn();
  validateBatchCourse(course, "white");
  const statCfg = BATCH3_STATS.find((s) => s.slug === course.slug);
  if (!statCfg) throw new Error(`Missing stats config for ${course.slug}`);
  const stats = buildStatsPayload(statCfg, nowIso);

  fs.writeFileSync(path.join(COURSES_DIR, `${course.slug}.json`), JSON.stringify(course, null, 2), "utf-8");
  fs.writeFileSync(path.join(STATS_DIR, `${course.slug}.json`), JSON.stringify(stats, null, 2), "utf-8");

  rows.push({
    slug: course.slug,
    chapters: course.lines.length,
    plies: course.lines.reduce((a, l) => a + l.moves.length, 0),
    mg: course.modelGames.map((m) => m.moves.length).join("+"),
    eg: course.characteristicEndgames.length,
  });
}

console.log("=== BATCH 3 COMPLETE (7/7) ===");
console.table(rows);
