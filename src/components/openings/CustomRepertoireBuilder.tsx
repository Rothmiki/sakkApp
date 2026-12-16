"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import {
  BookOpen,
  Edit3,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import type { ColorSide } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { detectOpeningFromMoves } from "@/lib/eco";

export interface CustomRepertoireLine {
  id: string;
  name: string;
  pgn: string;
  notes?: string;
  moveComments?: Record<number, string>;
}

export interface CustomRepertoireRow {
  id: string;
  name: string;
  side: ColorSide;
  pgn: string;
  lines?: CustomRepertoireLine[];
  created_at: string;
  updated_at?: string;
}

interface CustomRepertoireBuilderProps {
  repertoires: CustomRepertoireRow[];
  boardTheme: "slate" | "emerald" | "brown" | "blue";
  locale: "hu" | "en";
  fsrsByCourse: Map<string, { learned: number; due: number }>;
  onCreated: (rep: CustomRepertoireRow) => void;
  onUpdated: (rep: CustomRepertoireRow) => void;
  onDeleted: (id: string) => void;
}

function pgnToSanList(pgn: string): string[] {
  try {
    const c = new Chess();
    c.loadPgn(pgn);
    return c.history();
  } catch {
    return [];
  }
}

function sanListToPgn(sans: string[]): string {
  const c = new Chess();
  for (const s of sans) {
    try {
      c.move(s);
    } catch {
      break;
    }
  }
  return c.pgn();
}

export function CustomRepertoireBuilder({
  repertoires,
  boardTheme,
  locale,
  fsrsByCourse,
  onCreated,
  onUpdated,
  onDeleted,
}: CustomRepertoireBuilderProps) {
  const isHu = locale === "hu";

  const [editingId, setEditingId] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<"board" | "pgn">("board");
  const [repName, setRepName] = useState("");
  const [repSide, setRepSide] = useState<ColorSide>("white");
  const [listSideFilter, setListSideFilter] = useState<"all" | ColorSide>("all");

  // Active variation being recorded / edited
  const [varName, setVarName] = useState("");
  const [varNotes, setVarNotes] = useState("");
  const [recordedSans, setRecordedSans] = useState<string[]>([]);
  const [moveComments, setMoveComments] = useState<Record<number, string>>({});
  const [rawPgn, setRawPgn] = useState("");
  const [stagedLines, setStagedLines] = useState<CustomRepertoireLine[]>([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeChess = useMemo(() => {
    const c = new Chess();
    for (const san of recordedSans) {
      try {
        c.move(san);
      } catch {
        break;
      }
    }
    return c;
  }, [recordedSans]);

  const activeFen = activeChess.fen();
  const lastMove = useMemo<[string, string] | null>(() => {
    const h = activeChess.history({ verbose: true });
    if (h.length === 0) return null;
    const last = h[h.length - 1];
    return [last.from, last.to];
  }, [activeChess]);

  const detectedOpening = useMemo(() => detectOpeningFromMoves(recordedSans), [recordedSans]);

  const resetForm = () => {
    setEditingId(null);
    setRepName("");
    setRepSide("white");
    setVarName("");
    setVarNotes("");
    setRecordedSans([]);
    setMoveComments({});
    setRawPgn("");
    setStagedLines([]);
    setError("");
  };

  const handleBoardMove = (move: { from: string; to: string; promotion?: string; san: string }) => {
    setError("");
    setRecordedSans((prev) => [...prev, move.san]);
  };

  const handleUndoMove = () => {
    setRecordedSans((prev) => {
      const next = prev.slice(0, -1);
      setMoveComments((cm) => {
        const copy = { ...cm };
        delete copy[prev.length - 1];
        return copy;
      });
      return next;
    });
  };

  const buildCurrentLine = (): CustomRepertoireLine | null => {
    let pgn = "";
    if (inputMode === "board") {
      if (recordedSans.length === 0) return null;
      pgn = sanListToPgn(recordedSans);
    } else {
      if (!rawPgn.trim()) return null;
      const sans = pgnToSanList(rawPgn.trim());
      if (sans.length === 0) return null;
      pgn = sanListToPgn(sans);
    }
    return {
      id: `var-${Date.now()}-${stagedLines.length + 1}`,
      name:
        varName.trim() ||
        detectedOpening.opening?.name?.split(":")[1]?.trim() ||
        (isHu ? `Variáció #${stagedLines.length + 1}` : `Variation #${stagedLines.length + 1}`),
      pgn,
      notes: varNotes.trim(),
      moveComments: inputMode === "board" ? { ...moveComments } : {},
    };
  };

  const handleAddVariationToStage = () => {
    setError("");
    const built = buildCurrentLine();
    if (!built) {
      setError(
        isHu
          ? "Először lépj a táblán vagy illessz be érvényes PGN-t!"
          : "Record moves on the board or paste a valid PGN first."
      );
      return;
    }
    setStagedLines((prev) => [...prev, built]);
    setVarName("");
    setVarNotes("");
    setRecordedSans([]);
    setMoveComments({});
    setRawPgn("");
  };

  const handleLoadLineIntoEditor = (line: CustomRepertoireLine) => {
    setInputMode("board");
    setVarName(line.name);
    setVarNotes(line.notes || "");
    setRecordedSans(pgnToSanList(line.pgn));
    setMoveComments(line.moveComments ? { ...line.moveComments } : {});
    setStagedLines((prev) => prev.filter((l) => l.id !== line.id));
  };

  const handleSaveRepertoire = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const finalLines = [...stagedLines];
    const currentLine = buildCurrentLine();
    if (currentLine) {
      finalLines.push(currentLine);
    }

    const finalName =
      repName.trim() ||
      detectedOpening.opening?.name ||
      (isHu ? "Saját repertoár" : "Custom Repertoire");

    if (finalLines.length === 0) {
      setError(
        isHu
          ? "Legalább egy érvényes lépéssor (variáció) szükséges a mentéshez."
          : "At least one valid move sequence is required."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/repertoire", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          name: finalName,
          side: repSide,
          pgn: finalLines[0].pgn,
          lines: finalLines,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isHu ? "Nem sikerült menteni." : "Failed to save."));
        return;
      }
      if (editingId) {
        onUpdated(data as CustomRepertoireRow);
        setNotice(isHu ? "Repertoár frissítve!" : "Repertoire updated!");
      } else {
        onCreated(data as CustomRepertoireRow);
        setNotice(
          isHu
            ? "Saját repertoár elmentve! Most már gyakorolhatod FSRS kikérdezővel és Stockfish sparringgal."
            : "Custom repertoire saved! Ready for FSRS drills & Stockfish sparring."
        );
      }
      resetForm();
      setTimeout(() => setNotice(""), 5000);
    } finally {
      setSaving(false);
    }
  };

  const startEditingRep = (rep: CustomRepertoireRow) => {
    setEditingId(rep.id);
    setRepName(rep.name);
    setRepSide(rep.side);
    const existingLines =
      rep.lines && rep.lines.length > 0
        ? rep.lines
        : [{ id: `${rep.id}-main`, name: isHu ? "Főváltozat" : "Main Line", pgn: rep.pgn }];
    setStagedLines(existingLines);
    setRecordedSans([]);
    setMoveComments({});
    setRawPgn("");
    setVarName("");
    setVarNotes("");
    setError("");
  };

  const filteredReps = useMemo(() => {
    if (listSideFilter === "all") return repertoires;
    return repertoires.filter((r) => r.side === listSideFilter);
  }, [repertoires, listSideFilter]);

  const lastPlyIdx = recordedSans.length - 1;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT: INTERACTIVE REPERTOIRE CREATOR / EDITOR */}
      <form onSubmit={handleSaveRepertoire} className="panel space-y-4 p-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-widest text-[var(--brass)] uppercase">
              {editingId
                ? isHu
                  ? "REPERTOÁR SZERKESZTÉSE"
                  : "EDIT REPERTOIRE"
                : isHu
                ? "SAJÁT REPERTOÁR STÚDIÓ"
                : "CUSTOM REPERTOIRE STUDIO"}
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {isHu
                ? "Lépések rögzítése táblán vagy PGN-ből"
                : "Record Lines on Board or Import PGN"}
            </h2>
          </div>

          <div className="flex overflow-hidden rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] font-mono text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setInputMode("board")}
              className={`px-2.5 py-1.5 ${
                inputMode === "board"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {isHu ? "Táblás felvevő" : "Board Recorder"}
            </button>
            <button
              type="button"
              onClick={() => setInputMode("pgn")}
              className={`px-2.5 py-1.5 ${
                inputMode === "pgn"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              PGN Import
            </button>
          </div>
        </div>

        {/* Name + Side */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
              {isHu ? "Repertoár neve" : "Repertoire Name"}
            </label>
            <input
              type="text"
              value={repName}
              onChange={(e) => setRepName(e.target.value)}
              placeholder={
                isHu
                  ? "pl. Saját Caro-Kann / Bécsi csapda repertoár"
                  : "e.g. My Caro-Kann / Vienna Weapons"
              }
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
              {isHu ? "Oldalad" : "Your Side"}
            </label>
            <div className="flex gap-1.5">
              {(["white", "black"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRepSide(s)}
                  className={`flex-1 rounded-[4px] border py-2 text-xs font-bold ${
                    repSide === s
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)]"
                  }`}
                >
                  {s === "white" ? (isHu ? "♔ Világos" : "♔ White") : isHu ? "♚ Fekete" : "♚ Black"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Variation Title */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
              {isHu ? "Variáció / fejezet neve" : "Variation / Chapter Name"}
            </label>
            <input
              type="text"
              value={varName}
              onChange={(e) => setVarName(e.target.value)}
              placeholder={isHu ? "pl. Főváltozat / 4.Bc4 ellen" : "e.g. Main Line / vs 4.Bc4"}
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--ink)]"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
              {isHu ? "Stratégiai jegyzet (opcionális)" : "Plan Note (optional)"}
            </label>
            <input
              type="text"
              value={varNotes}
              onChange={(e) => setVarNotes(e.target.value)}
              placeholder={isHu ? "pl. Támadás f7 ellen, ...c5 törés" : "e.g. Break with ...c5"}
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--ink)]"
            />
          </div>
        </div>

        {inputMode === "board" ? (
          <div className="space-y-3">
            <div className="mx-auto max-w-[380px]">
              <InteractiveBoard
                fen={activeFen}
                orientation={repSide}
                interactive={true}
                allowedColor="both"
                lastMove={lastMove}
                boardTheme={boardTheme}
                onMove={handleBoardMove}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 font-mono text-xs">
              <div className="min-w-0 flex-1 truncate text-[var(--ink-muted)]">
                {detectedOpening.opening ? (
                  <span>
                    <strong className="text-[var(--brass)]">{detectedOpening.opening.eco}</strong>{" "}
                    {detectedOpening.opening.name}
                  </span>
                ) : recordedSans.length === 0 ? (
                  <span>
                    {isHu
                      ? "Lépj a táblán a saját variációd rögzítéséhez..."
                      : "Play moves on the board to record your line..."}
                  </span>
                ) : (
                  <span>{sanListToPgn(recordedSans)}</span>
                )}
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  disabled={recordedSans.length === 0}
                  onClick={handleUndoMove}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface)] px-2 py-1 text-[11px] font-bold text-[var(--ink)] disabled:opacity-40"
                >
                  <Undo2 className="h-3 w-3" />
                  {isHu ? "Vissza" : "Undo"}
                </button>
                <button
                  type="button"
                  disabled={recordedSans.length === 0}
                  onClick={() => {
                    setRecordedSans([]);
                    setMoveComments({});
                  }}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface)] px-2 py-1 text-[11px] font-bold text-[var(--ink)] disabled:opacity-40"
                >
                  <RotateCcw className="h-3 w-3" />
                  {isHu ? "Törlés" : "Clear"}
                </button>
              </div>
            </div>

            {recordedSans.length > 0 && (
              <div className="space-y-2 rounded-[4px] border border-[var(--line)] bg-[var(--bg)] p-3">
                <div className="font-mono text-xs text-[var(--ink)]">
                  {sanListToPgn(recordedSans)}
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[var(--ink-muted)] uppercase">
                    {isHu
                      ? `Megjegyzés a legutóbbi lépéshez (${recordedSans[lastPlyIdx]}):`
                      : `Comment for last move (${recordedSans[lastPlyIdx]}):`}
                  </label>
                  <input
                    type="text"
                    value={moveComments[lastPlyIdx] || ""}
                    onChange={(e) =>
                      setMoveComments((prev) => ({ ...prev, [lastPlyIdx]: e.target.value }))
                    }
                    placeholder={
                      isHu
                        ? "pl. Fontos közbeiktatott sakk, itt nem szabad visszavenni!"
                        : "e.g. Key intermediate check before recapturing!"
                    }
                    className="w-full rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <label className="mb-1 block font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
              PGN
            </label>
            <textarea
              rows={5}
              value={rawPgn}
              onChange={(e) => setRawPgn(e.target.value)}
              placeholder="1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5..."
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--ink)]"
            />
          </div>
        )}

        {/* Stage another variation button */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleAddVariationToStage}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--brass)] hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            {isHu ? "Variáció hozzáadása (+ új vonal)" : "Add Variation (+ another line)"}
          </button>
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
            {stagedLines.length}{" "}
            {isHu ? "hozzáadott variáció" : "staged variations"}
          </span>
        </div>

        {/* Staged Variations List */}
        {stagedLines.length > 0 && (
          <div className="divide-y divide-[var(--line)] rounded-[4px] border border-[var(--line)] bg-[var(--bg)]">
            {stagedLines.map((line, idx) => (
              <div key={line.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-[var(--ink)]">
                    {idx + 1}. {line.name}
                  </div>
                  <div className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                    {line.pgn}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleLoadLineIntoEditor(line)}
                    className="rounded-[3px] border border-[var(--line-strong)] px-2 py-1 font-mono text-[10px] font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    {isHu ? "Szerkeszt" : "Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStagedLines((prev) => prev.filter((x) => x.id !== line.id))}
                    className="p-1 text-[var(--ink-muted)] hover:text-[var(--crimson)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-xs font-semibold text-[var(--crimson)]">{error}</p>}
        {notice && <p className="text-xs font-semibold text-[var(--accent)]">{notice}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[var(--accent)] py-2.5 text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {editingId
              ? isHu
                ? "Változtatások mentése"
                : "Save Changes"
              : isHu
              ? "Repertoár mentése & FSRS aktiválása"
              : "Save Repertoire & Enable FSRS"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-4 py-2.5 text-xs font-bold text-[var(--ink)]"
            >
              {isHu ? "Mégse" : "Cancel"}
            </button>
          )}
        </div>
      </form>

      {/* RIGHT: SAVED CUSTOM REPERTOIRES LIST */}
      <div className="space-y-4 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-editorial text-xl font-semibold text-[var(--ink)]">
            {isHu ? `Mentett Saját Repertoárjaim (${repertoires.length})` : `My Custom Repertoires (${repertoires.length})`}
          </h3>
          <div className="flex gap-1 font-mono text-[11px] font-bold">
            {(["all", "white", "black"] as const).map((sf) => (
              <button
                key={sf}
                type="button"
                onClick={() => setListSideFilter(sf)}
                className={`rounded-[3px] px-2.5 py-1 uppercase ${
                  listSideFilter === sf
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {sf === "all"
                  ? isHu
                    ? "Mind"
                    : "All"
                  : sf === "white"
                  ? isHu
                    ? "Világos"
                    : "White"
                  : isHu
                  ? "Fekete"
                  : "Black"}
              </button>
            ))}
          </div>
        </div>

        {filteredReps.length === 0 ? (
          <div className="panel space-y-2 p-10 text-center text-sm text-[var(--ink-muted)]">
            <p className="font-semibold text-[var(--ink)]">
              {isHu ? "Még nincs saját repertoárod ebben a nézetben." : "No custom repertoires yet."}
            </p>
            <p className="text-xs">
              {isHu
                ? "Lépj a bal oldali táblán, adj hozzá 1 vagy több variációt, és mentsd el — utána ugyanolyan FSRS kikérdezővel és Stockfish sparringgal gyakorolhatod, mint a 45 Mesterkurzust!"
                : "Record moves on the board to the left, add multiple variations, and save — then practice with full FSRS drills and Stockfish sparring!"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReps.map((rep) => {
              const lines =
                rep.lines && rep.lines.length > 0
                  ? rep.lines
                  : [{ id: `${rep.id}-main`, name: isHu ? "Főváltozat" : "Main Line", pgn: rep.pgn }];
              const fsrs = fsrsByCourse.get(rep.id);
              return (
                <div key={rep.id} className="panel overflow-hidden">
                  <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-[2px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--brass)] uppercase">
                          {rep.side === "white"
                            ? isHu
                              ? "♔ Világos"
                              : "♔ White"
                            : isHu
                            ? "♚ Fekete"
                            : "♚ Black"}
                        </span>
                        <span className="truncate font-editorial text-lg font-semibold text-[var(--ink)]">
                          {rep.name}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--ink-muted)]">
                        <span>
                          {lines.length} {isHu ? "variáció" : "variations"}
                        </span>
                        {fsrs && (
                          <>
                            <span>•</span>
                            <span className="text-[var(--accent)]">
                              {fsrs.learned} FSRS {isHu ? "kártya" : "cards"}
                            </span>
                            {fsrs.due > 0 && (
                              <span className="text-[var(--crimson)]">
                                ({fsrs.due} {isHu ? "esedékes" : "due"})
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <Link
                        href={`/openings/${rep.id}`}
                        className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        {isHu ? "FSRS & Spar" : "Drill & Spar"}
                      </Link>
                      <button
                        type="button"
                        onClick={() => startEditingRep(rep)}
                        title={isHu ? "Szerkesztés" : "Edit"}
                        className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleted(rep.id)}
                        title={isHu ? "Törlés" : "Delete"}
                        className="rounded-[4px] border border-[var(--line)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--crimson)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Variation preview strip */}
                  <div className="divide-y divide-[var(--line)] border-t border-[var(--line)] bg-[var(--surface-2)]/60">
                    {lines.slice(0, 4).map((l, idx) => (
                      <div key={l.id} className="flex items-center justify-between gap-2 px-4 py-1.5 text-xs">
                        <span className="font-medium text-[var(--ink)]">
                          {idx + 1}. {l.name}
                        </span>
                        <span className="max-w-[55%] truncate font-mono text-[11px] text-[var(--ink-muted)]">
                          {l.pgn}
                        </span>
                      </div>
                    ))}
                    {lines.length > 4 && (
                      <div className="px-4 py-1.5 font-mono text-[10px] text-[var(--ink-muted)]">
                        +{lines.length - 4} {isHu ? "további variáció" : "more variations"}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
