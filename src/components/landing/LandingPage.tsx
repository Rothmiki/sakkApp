"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Lock } from "lucide-react";
import { useAppContext } from "@/components/layout/AppShell";
import { MiniBoard } from "@/components/chess/MiniBoard";

interface ShowcaseOpening {
  slug: string;
  eco: string;
  side: "white" | "black";
  nameHu: string;
  nameEn: string;
  lineNotation: string;
  moves: string[];
  chapters: number;
  puzzles: number;
  tagHu: string;
  tagEn: string;
  summaryHu: string;
  summaryEn: string;
}

const HERO_PLATES: ShowcaseOpening[] = [
  {
    slug: "caro-kann-defense",
    eco: "B12",
    side: "black",
    nameHu: "Caro-Kann védelem",
    nameEn: "Caro-Kann Defense",
    lineNotation: "1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6",
    moves: ["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6"],
    chapters: 16,
    puzzles: 44,
    tagHu: "Sziklaszilárd 1.e4 ellen",
    tagEn: "Rock-solid vs 1.e4",
    summaryHu:
      "Hillbilly-büntetés 600-on, Előretörés, Csere, Panov–Botvinnik és Fantasy 2000+-ig, Capablanca és Karpov mesterjátszmáival.",
    summaryEn:
      "Punish 600-Elo Hillbilly traps up through Advance, Panov-Botvinnik & Fantasy lines, with Capablanca & Karpov model games.",
  },
  {
    slug: "italian-game",
    eco: "C50",
    side: "white",
    nameHu: "Olasz játék",
    nameEn: "Italian Game",
    lineNotation: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6"],
    chapters: 15,
    puzzles: 40,
    tagHu: "Klasszikus támadó-stratégiai alap",
    tagEn: "Classical attacking & positional weapon",
    summaryHu:
      "Fried Liver, Evans-csel, Giuoco Piano és Giuoco Pianissimo — teljes középjáték-tervek d3–c3–Nbd2–Nf1–Ng3 manőverrel.",
    summaryEn:
      "Fried Liver, Evans Gambit, Giuoco Piano & Pianissimo — complete middlegame plans with the classic d3–c3–Nbd2–Nf1–Ng3 maneuver.",
  },
  {
    slug: "sicilian-accelerated-dragon",
    eco: "B35",
    side: "black",
    nameHu: "Szicíliai Gyorsított Sárkány",
    nameEn: "Sicilian Accelerated Dragon",
    lineNotation: "1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6",
    moves: ["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "g6"],
    chapters: 16,
    puzzles: 40,
    tagHu: "Dinamikus győzelemre törő fegyver",
    tagEn: "Dynamic counterattacking system",
    summaryHu:
      "Bowdler, Alapin, Smith-Morra, Grand Prix, Rossolimo és Maróczy-kötés egyetlen összefüggő rendszerben.",
    summaryEn:
      "Bowdler, Alapin, Smith-Morra, Grand Prix, Rossolimo & Maróczy Bind unified into one sharp fighting system.",
  },
  {
    slug: "queens-gambit",
    eco: "D06",
    side: "white",
    nameHu: "Vezércsel",
    nameEn: "Queen's Gambit",
    lineNotation: "1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7"],
    chapters: 15,
    puzzles: 40,
    tagHu: "Időtálló centrumuralom",
    tagEn: "Timeless central control",
    summaryHu:
      "Carlsbad kisebbségi támadás, Elfogadott Vezércsel, Szláv, Fél-szláv és Albin-ellencsel cáfolat 2000+ szintig.",
    summaryEn:
      "Carlsbad minority attack, QGA, Slav, Semi-Slav & Albin Countergambit refutations built all the way to 2000+.",
  },
];

const CURRICULUM_PREVIEW: ShowcaseOpening[] = [
  ...HERO_PLATES,
  {
    slug: "london-system",
    eco: "D00",
    side: "white",
    nameHu: "Londoni rendszer",
    nameEn: "London System",
    lineNotation: "1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.c3 Nc6",
    moves: ["d4", "d5", "Bf4", "Nf6", "e3", "c5", "c3", "Nc6"],
    chapters: 14,
    puzzles: 40,
    tagHu: "Stabil szerkezet minden ellen",
    tagEn: "Universal solid structure",
    summaryHu: "Anti-London ...Qb6 válaszok, Ne5-ék és királyszárnyi h4–h5 roham.",
    summaryEn: "Anti-London ...Qb6 counters, the Ne5 outpost & kingside h4–h5 storms.",
  },
  {
    slug: "kings-indian-defense",
    eco: "E60",
    side: "black",
    nameHu: "Királyindiai védelem",
    nameEn: "King's Indian Defense",
    lineNotation: "1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6"],
    chapters: 14,
    puzzles: 40,
    tagHu: "Királyszárnyi mattroham 1.d4 ellen",
    tagEn: "Kingside mating storms vs 1.d4",
    summaryHu: "Mar del Plata ...f5–f4 roham, Sämisch, Négygyalogos és Bayonet védelem.",
    summaryEn: "Mar del Plata ...f5–f4 attacks, Sämisch, Four Pawns & Bayonet defenses.",
  },
];

export function LandingPage() {
  const { locale, t } = useAppContext();
  const [plateIdx, setPlateIdx] = useState(0);
  const activePlate = HERO_PLATES[plateIdx];

  const isHu = locale === "hu";

  const methodPillars = [
    {
      num: "01",
      title: isHu ? "Élő-sávos repertoár (600 → 2000+)" : "Elo-Tiered Repertoire (600 → 2000+)",
      body: isHu
        ? "Külön fejezetek a 600–1000-es amatőr trükkökre (korai Qh5, Bowdler, Fried Liver) és a 1800–2000+ elvi főváltozatokra — valós Élő-sávos ellenfél-statisztikákkal."
        : "Dedicated chapters for 600–1000 amateur sidelines (early Qh5, Bowdler, Fried Liver) all the way to 1800–2000+ mainlines, backed by Elo-bracket opponent statistics.",
    },
    {
      num: "02",
      title: isHu
        ? "Flores Rios gyalogstruktúra-atlasz & Kvízek"
        : "Flores Rios Pawn Structures & Decision Quizzes",
      body: isHu
        ? "135 részletes gyalogstruktúra-terv és 180 interaktív középjáték-kvíz, hogy a 10. lépés után se állj meg tanácstalanul a tábla felett."
        : "135 structural guides and 180 interactive middlegame decision quizzes so you always know the exact pawn breaks and piece maneuvers after move 10.",
    },
    {
      num: "03",
      title: isHu ? "FSRS Memória-kikérdezés" : "FSRS Spaced-Repetition Drill",
      body: isHu
        ? "Tudományos ismétlési algoritmus fejezet-szintű zöld pipa követéssel, azonnali hibajelzéssel és sikeres teljesítési visszajelzéssel."
        : "Scientific spaced-repetition scheduling with persistent chapter mastery badges, instant move feedback, and clear completion summaries.",
    },
    {
      num: "04",
      title: isHu
        ? "Nyitás-taktikák & Teljes Mesterjátszmák"
        : "Opening Tactics & Complete Model Games",
      body: isHu
        ? "Minden megnyitáshoz 32–44 valódi, nyitásra szűrt Lichess taktika és 2 teljes kommentált mesterjátszma „Találd ki a mester lépését” móddal."
        : "32–44 real OpeningTags-filtered Lichess puzzles per course plus 2 full annotated master games with interactive Guess the Move mode.",
    },
    {
      num: "05",
      title: isHu
        ? "Karakterisztikus Végjátékok & Stockfish 19"
        : "Characteristic Endgames & Stockfish 19",
      body: isHu
        ? "135 nyitásból születő végjáték-állás és 600–2250 Élő adaptív botok, böngészőben futó Stockfish 19 WASM motorral és élő lépésértékeléssel."
        : "135 opening-specific endgame positions and adaptive 600–2250 Elo sparring bots powered by local in-browser Stockfish 19 WASM.",
    },
    {
      num: "06",
      title: isHu
        ? "Chess.com Meccs-szinkron & Baki-Edző"
        : "Chess.com Game Review & Blunder Trainer",
      body: isHu
        ? "Importáld a Chess.com meccseidet egy kattintással, elemezd Stockfish 19-cel, és gyakorold vissza a saját bakijaidat személyes taktikai feladványként."
        : "Import your Chess.com archive in one click, run Stockfish 19 accuracy & blunder analysis, and turn your own mistakes into personal puzzles.",
    },
  ];

  const roadmapStages = [
    {
      elo: "600 – 1000",
      title: isHu ? "Csapdavédelem & Alapelvek" : "Trap Shield & Core Habits",
      desc: isHu
        ? "Amatőr melléklépések büntetése, lógó bábuk felismerése a Látás Árkádban, tiszta fejlődés és sáncolás."
        : "Punish early amateur sidelines, eliminate one-move blunders in Vision Arcade, and build crisp development habits.",
    },
    {
      elo: "1000 – 1400",
      title: isHu ? "Klub-repertoár & Taktikai Rutin" : "Club Repertoire & Tactical Eye",
      desc: isHu
        ? "A leggyakoribb válaszok (Alapin, Előretörés, Csere, London) 10–14 lépésig + nyitásspecifikus Lichess taktikai csomagok."
        : "Master the most frequent club responses (Alapin, Advance, Exchange, London) 10–14 moves deep with targeted tactical packs.",
    },
    {
      elo: "1400 – 1800",
      title: isHu ? "Struktúra & Középjáték-tervek" : "Structures & Middlegame Plans",
      desc: isHu
        ? "Gyalogtörések időzítése, jó vs. rossz futó, középjáték-kvízek és Chess.com meccsek Stockfish 19 elemzése."
        : "Time key pawn breaks, master good vs. bad bishops, pass middlegame quizzes, and review every Chess.com game with Stockfish 19.",
    },
    {
      elo: "1800 – 2000+",
      title: isHu ? "Mély Elmélet, Mesterjátszmák & Végjáték" : "Deep Theory, Classics & Endgames",
      desc: isHu
        ? "Kritikus főváltozatok, 90 teljes mesterjátszma „Találd ki a lépést” módban és karakterisztikus végjáték-konverzió."
        : "Critical theoretical tests, 90 full annotated classics in Guess-the-Move mode, and surgical opening endgame conversion.",
    },
  ];

  const faqs = [
    {
      q: isHu ? "Miért kell fiók a használathoz?" : "Why do I need an account to enter?",
      a: isHu
        ? "Minden tanulási haladásod — az FSRS memória-kikérdezések, a taktikai Élő-pontszámod, a Chess.com partijaid és a saját baki-gyűjteményed — személyes fiókhoz kötötten, biztonságosan tárolódik."
        : "Your entire study state — FSRS spaced-repetition schedules, tactics rating, synced Chess.com games, and personal blunder puzzles — is privately tied to your account.",
    },
    {
      q: isHu ? "Magyarul és angolul is teljes a tananyag?" : "Is every course available in both Hungarian and English?",
      a: isHu
        ? "Igen! Mind a 45 mesterkurzus, 608 fejezet, 135 gyalogstruktúra, 180 kvíz, 90 mesterjátszma és 135 végjáték 100%-ban kétnyelvű — a fejlécben egy kattintással válthatsz HU és EN között."
        : "Yes! All 45 masterclasses, 608 chapters, 135 pawn structures, 180 quizzes, 90 model games, and 135 endgames are 100% bilingual — switch HU/EN anytime in the top bar.",
    },
    {
      q: isHu ? "Kell külső előfizetés a Stockfish 19 elemzéshez?" : "Does Stockfish 19 analysis require any paid add-on?",
      a: isHu
        ? "Nem. A Stockfish 19 WASM közvetlenül a saját böngésződben fut Web Workerben, a Chess.com szinkronizálás pedig a nyilvános Chess.com archívumot használja."
        : "No. Stockfish 19 WASM runs directly inside your browser via Web Worker, and Chess.com sync works with any public Chess.com username.",
    },
  ];

  return (
    <div className="space-y-16 pb-10">
      {/* 1. EDITORIAL HERO — Asymmetric 12-Col Split with Interactive Tabiya Plate */}
      <section className="grid grid-cols-1 gap-8 border-b border-[var(--line)] pb-12 pt-2 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[var(--brass)] uppercase">
            <Lock className="h-3 w-3" />
            {isHu
              ? "Privát Sakk-Munkaasztal • 600 → 2000+ Élő"
              : "Members-Only Chess Workbench • 600 → 2000+ Elo"}
          </div>

          <h1 className="font-editorial mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-[var(--ink)] [text-wrap:balance] sm:text-5xl lg:text-[3.55rem]">
            {isHu ? (
              <>
                Minden megnyitás, taktika és végjáték —{" "}
                <span className="italic text-[var(--brass)]">600-tól 2000+ Élőig.</span>
              </>
            ) : (
              <>
                Every opening, tactic & endgame —{" "}
                <span className="italic text-[var(--brass)]">from 600 to 2000+ Elo.</span>
              </>
            )}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)] [text-wrap:pretty] sm:text-lg">
            {isHu
              ? "Nem felszínes 8 lépéses videókivonatok: 45 teljes, 12-pillérű mesterkurzus, 608 Élő-sávos fejezet, Flores Rios gyalogstruktúrák, 2 081 valódi Lichess feladvány, 90 mesterjátszma és böngészőben futó Stockfish 19 — egyetlen, reklámmentes műhelyben."
              : "Beyond shallow 8-move summaries: 45 complete 12-pillar masterclasses, 608 Elo-tiered chapters, Flores Rios pawn structures, 2,081 real Lichess tactics, 90 full model games, and in-browser Stockfish 19 — in one calm, distraction-free studio."}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/auth?mode=register"
              className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
            >
              {isHu ? "Ingyenes fiók létrehozása" : "Create Free Account"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth?mode=login"
              className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:bg-[var(--surface-2)]"
            >
              {isHu ? "Bejelentkezés meglévő fiókkal" : "Sign In"}
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-[var(--ink-muted)]">
            {[
              isHu ? "100% Magyar + Angol" : "100% Hungarian & English",
              isHu ? "Stockfish 19 WASM lokálisan" : "In-browser Stockfish 19 WASM",
              isHu ? "Chess.com archívum elemzés" : "Chess.com Game Review",
            ].map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Interactive Editorial Tabiya Plate */}
        <div className="lg:col-span-5">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5">
              <span className="font-mono text-[11px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                {isHu ? "Kurzus-előnézet • 12-Pillér 100%" : "Course Plate • 12-Pillar 100%"}
              </span>
              <span className="font-mono text-[11px] font-bold text-[var(--brass)]">
                {activePlate.eco} •{" "}
                {activePlate.side === "white" ? t.common.white : t.common.black}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-12 sm:items-center">
              <div className="mx-auto w-full max-w-[230px] sm:col-span-6">
                <MiniBoard moves={activePlate.moves} orientation={activePlate.side} />
              </div>

              <div className="flex flex-col justify-between space-y-3 sm:col-span-6">
                <div>
                  <span className="font-mono text-[10px] font-bold tracking-wider text-[var(--accent)] uppercase">
                    {isHu ? activePlate.tagHu : activePlate.tagEn}
                  </span>
                  <h2 className="font-editorial mt-1 text-2xl font-semibold leading-tight text-[var(--ink)]">
                    {isHu ? activePlate.nameHu : activePlate.nameEn}
                  </h2>
                  <p className="mt-1.5 font-mono text-[11px] text-[var(--ink-faint)]">
                    {activePlate.lineNotation}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-muted)] [text-wrap:pretty]">
                    {isHu ? activePlate.summaryHu : activePlate.summaryEn}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[var(--line)] pt-3 font-mono text-[11px]">
                  <div>
                    <div className="text-[var(--ink-faint)]">
                      {isHu ? "Fejezetek" : "Chapters"}
                    </div>
                    <div className="font-bold text-[var(--ink)]">{activePlate.chapters}</div>
                  </div>
                  <div>
                    <div className="text-[var(--ink-faint)]">
                      {isHu ? "Nyitás-taktika" : "Tactics"}
                    </div>
                    <div className="font-bold text-[var(--ink)]">{activePlate.puzzles}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Opening Switcher Strip */}
            <div className="grid grid-cols-4 border-t border-[var(--line)] bg-[var(--surface-2)]">
              {HERO_PLATES.map((plate, idx) => (
                <button
                  key={plate.slug}
                  type="button"
                  onClick={() => setPlateIdx(idx)}
                  className={`border-r border-[var(--line)] px-2 py-2.5 text-center font-mono text-[11px] font-bold transition last:border-r-0 ${
                    idx === plateIdx
                      ? "bg-[var(--surface)] text-[var(--accent)] shadow-[inset_0_2px_0_0_var(--accent)]"
                      : "text-[var(--ink-muted)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)]"
                  }`}
                >
                  {plate.eco}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. SWISS HAIRLINE METRICS BAR */}
      <section aria-label={isHu ? "Platform adatok" : "Platform metrics"}>
        <div className="grid grid-cols-2 border border-[var(--line)] bg-[var(--surface)] md:grid-cols-4">
          {[
            {
              value: "45",
              label: isHu ? "12-Pillérű Mesterkurzus" : "12-Pillar Masterclasses",
              sub: isHu ? "Mind 100% HU + EN" : "All 100% HU + EN",
            },
            {
              value: "608",
              label: isHu ? "Élő-sávos Fejezet" : "Elo-Tiered Chapters",
              sub: isHu ? "8 626 kommentált lépés" : "8,626 annotated plies",
            },
            {
              value: "2 081",
              label: isHu ? "Hitelesített Lichess Taktika" : "Verified Lichess Tactics",
              sub: isHu ? "1 648 nyitásspecifikus + 433" : "1,648 by opening + 433",
            },
            {
              value: "90",
              label: isHu ? "Teljes Mesterjátszma" : "Full Annotated Classics",
              sub: isHu ? "135 végjáték • 180 kvíz" : "135 endgames • 180 quizzes",
            },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`p-5 ${idx > 0 ? "border-t border-[var(--line)] md:border-t-0 md:border-l" : ""} ${
                idx === 1 || idx === 3 ? "border-l border-[var(--line)] md:border-l" : ""
              }`}
            >
              <div className="font-mono text-3xl font-bold tracking-tight text-[var(--ink)]">
                {stat.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--ink)]">{stat.label}</div>
              <div className="mt-0.5 font-mono text-xs text-[var(--ink-faint)]">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. THE 12-PILLAR METHOD (Editorial Numbered Ledger) */}
      <section id="modszer" className="scroll-mt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <p className="font-mono text-xs font-semibold tracking-widest text-[var(--brass)] uppercase">
              {isHu ? "A 12-Pillérű Rendszer" : "The 12-Pillar Architecture"}
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--ink)] [text-wrap:balance] sm:text-4xl">
              {isHu
                ? "Nem csak az első 6 lépést tanítja meg."
                : "Built to carry you far past move 6."}
            </h2>
          </div>
          <p className="max-w-md text-sm text-[var(--ink-muted)] [text-wrap:pretty]">
            {isHu
              ? "Minden egyes megnyitás végigvisz az amatőr csapdáktól a gyalogstruktúrákon és mesterjátszmákon át a jellegzetes végjátékokig."
              : "Every single opening guides you from amateur traps through pawn structures and annotated classics straight into its characteristic endgames."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-10 divide-y divide-[var(--line)] border-b border-[var(--line)] lg:grid-cols-2 lg:divide-y-0">
          {methodPillars.map((item) => (
            <article
              key={item.num}
              className="flex items-baseline gap-4 border-b border-[var(--line)] py-5"
            >
              <span className="font-mono text-xs font-bold text-[var(--brass)]">{item.num}</span>
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)] [text-wrap:pretty]">
                  {item.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. CURRICULUM PREVIEW — 6 Illustrated Masterclass Cards */}
      <section id="kurikulum" className="scroll-mt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <p className="font-mono text-xs font-semibold tracking-widest text-[var(--ink-muted)] uppercase">
              {isHu ? "Kurikulum Ízelítő" : "Curriculum Preview"}
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--ink)] [text-wrap:balance]">
              {isHu
                ? "45 teljes mesterkurzus — Világossal és Feketével"
                : "45 complete masterclasses — White & Black"}
            </h2>
          </div>
          <Link
            href="/auth?mode=register&next=/openings"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--accent)] hover:underline"
          >
            {isHu ? "Mind a 45 kurzus megnyitása" : "Unlock all 45 courses"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CURRICULUM_PREVIEW.map((course) => (
            <Link
              key={course.slug}
              href={`/auth?mode=register&next=/openings/${course.slug}`}
              className="panel group flex gap-4 p-4 transition hover:border-[var(--accent)]"
            >
              <div className="w-24 shrink-0">
                <MiniBoard moves={course.moves} orientation={course.side} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                    <span>
                      {course.eco} • {course.side === "white" ? t.common.white : t.common.black}
                    </span>
                    <span className="rounded-[2px] border border-[var(--brass)]/50 bg-[var(--brass-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--brass)]">
                      12-P
                    </span>
                  </div>
                  <h3 className="font-editorial mt-1 text-xl font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)]">
                    {isHu ? course.nameHu : course.nameEn}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {isHu ? course.summaryHu : course.summaryEn}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[var(--ink-faint)]">
                  <span>
                    {course.chapters} {isHu ? "fej." : "ch."} • {course.puzzles}{" "}
                    {isHu ? "taktika" : "puzzles"}
                  </span>
                  <span className="font-bold text-[var(--accent)]">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. ELO ROADMAP (600 -> 2000+ Four-Stage Strip) */}
      <section>
        <div className="mb-5 border-b border-[var(--line)] pb-3">
          <p className="font-mono text-xs font-semibold tracking-widest text-[var(--ink-muted)] uppercase">
            {isHu ? "Strukturált fejlődés" : "Structured Progression"}
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--ink)]">
            {isHu ? "Útiterv 600-tól 2000+ Élőig" : "Your Roadmap from 600 to 2000+ Elo"}
          </h2>
        </div>

        <div className="grid grid-cols-1 border border-[var(--line)] bg-[var(--surface)] sm:grid-cols-2 lg:grid-cols-4">
          {roadmapStages.map((stage, idx) => (
            <div
              key={stage.elo}
              className={`p-5 ${idx > 0 ? "border-t border-[var(--line)] lg:border-t-0 lg:border-l" : ""}`}
            >
              <div className="font-mono text-xs font-bold text-[var(--accent)]">{stage.elo}</div>
              <h3 className="font-editorial mt-1.5 text-xl font-semibold text-[var(--ink)]">
                {stage.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)] [text-wrap:pretty]">
                {stage.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FAQ + FINAL EDITORIAL CTA */}
      <section id="gyik" className="grid grid-cols-1 gap-8 scroll-mt-20 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="font-editorial border-b border-[var(--line)] pb-3 text-2xl font-semibold text-[var(--ink)]">
            {isHu ? "Gyakori kérdések" : "Frequently Asked Questions"}
          </h2>
          <div className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
            {faqs.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[var(--ink)] hover:text-[var(--accent)]">
                  <span>{item.q}</span>
                  <span className="font-mono text-xs text-[var(--ink-faint)] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)] [text-wrap:pretty]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>

        <div className="panel flex flex-col justify-between bg-[var(--surface-2)] p-7 lg:col-span-6">
          <div>
            <p className="font-mono text-xs font-semibold tracking-widest text-[var(--brass)] uppercase">
              {t.brand} • {t.brandSub}
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold leading-tight text-[var(--ink)] [text-wrap:balance]">
              {isHu
                ? "Lépj be a műhelybe és kezdd el az első mesterkurzust."
                : "Step into the studio and start your first masterclass."}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] [text-wrap:pretty]">
              {isHu
                ? "Hozz létre fiókot 20 másodperc alatt, állítsd be a jelenlegi Élő-szintedet, és azonnal megnyílik mind a 45 kurzus, a 2 081 taktika és a Stockfish 19 elemző."
                : "Create your account in 20 seconds, set your current Elo, and unlock all 45 masterclasses, 2,081 tactics, and Stockfish 19 analysis immediately."}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/auth?mode=register"
              className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
            >
              {isHu ? "Regisztráció és kezdés" : "Register & Start Training"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth?mode=login"
              className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)]"
            >
              {isHu ? "Belépés" : "Sign In"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
