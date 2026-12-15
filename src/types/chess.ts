export type ColorSide = "white" | "black";

export interface BoardArrow {
  orig: string;
  dest: string;
  brush?: "green" | "red" | "blue" | "yellow";
}

export interface SquareHighlight {
  square: string;
  brush?: "green" | "red" | "blue" | "yellow";
}

export type LocalizedText = string | { hu: string; en: string };

export interface AnnotatedMove {
  san: string;
  comment: string;
  commentHu?: string;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
  badge?: "key" | "trap" | "mistake" | "idea" | "brilliant";
}

export type OpponentEloTier = "600–1000" | "1000–1400" | "1400–1800" | "1800–2000+" | "All Levels";

export interface OpeningLine {
  id: string;
  name: string;
  nameHu?: string;
  subtitle: string;
  subtitleHu?: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  eloTier?: OpponentEloTier;
  chapterType?: "mainline" | "response" | "trap" | "tactics" | "middlegame" | "endgame";
  planSummary?: string;
  planSummaryHu?: string;
  moves: AnnotatedMove[];
}

export type EloBracketKey = "600-1000" | "1000-1400" | "1400-1800" | "1800-2200" | "masters";

export interface EloBracketMoveStat {
  san: string;
  uci: string;
  pct: number;
  whiteWinPct: number;
  drawPct: number;
  blackWinPct: number;
  games: number;
  note?: LocalizedText;
}

export interface EloBracketStats {
  tabiyaFen: string;
  tabiyaLabel: LocalizedText;
  source: "lichess-api" | "lichess-empirical";
  updatedAt: string;
  brackets: Record<EloBracketKey, EloBracketMoveStat[]>;
}

export interface PawnStructureGuide {
  id: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  fen: string;
  orientation: ColorSide;
  summary: LocalizedText;
  keyBreaks: LocalizedText[];
  whitePlans: LocalizedText[];
  blackPlans: LocalizedText[];
  highlights?: SquareHighlight[];
  arrows?: BoardArrow[];
}

export interface PositionalQuiz {
  id: string;
  title: LocalizedText;
  eloTier: OpponentEloTier;
  fen: string;
  orientation: ColorSide;
  prompt: LocalizedText;
  /** Accepted UCI or SAN moves */
  acceptedMoves: string[];
  bestMoveSan: string;
  hint: LocalizedText;
  explanation: LocalizedText;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
}

export interface AnnotatedModelGame {
  id: string;
  title: LocalizedText;
  white: string;
  black: string;
  event: string;
  year: number;
  result: "1-0" | "0-1" | "1/2-1/2";
  eco: string;
  orientation: ColorSide;
  summary: LocalizedText;
  /** 0-based ply indices where "Guess the Move" pauses and quizzes the learner */
  keyMoveIndices: number[];
  moves: AnnotatedMove[];
}

export interface CharacteristicEndgame {
  id: string;
  title: LocalizedText;
  eloTier: OpponentEloTier;
  fen: string;
  orientation: ColorSide;
  objective: "win" | "draw";
  summary: LocalizedText;
  keyRules: LocalizedText[];
  recommendedElo: number;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
}

export interface OpeningCourseExtension {
  slug: string;
  masterclassTier: "golden-12";
  overviewHu?: string;
  keyIdeasHu?: string[];
  commonTrapsHu?: string[];
  pawnStructureHu?: string;
  /** Full replacement or enriched bilingual lines for the 12-pillar Golden Standard */
  lines: OpeningLine[];
  pawnStructures: PawnStructureGuide[];
  decisionQuizzes: PositionalQuiz[];
  modelGames: AnnotatedModelGame[];
  characteristicEndgames: CharacteristicEndgame[];
}

export interface OpeningCourse {
  slug: string;
  name: string;
  eco: string;
  side: ColorSide;
  category:
    | "White 1.e4"
    | "White 1.e4 Gambits"
    | "White Anti-Defenses"
    | "White 1.d4 & Flank"
    | "Black vs 1.e4"
    | "Black vs 1.d4";
  eloRange: string;
  minElo: number;
  style: ("Beginner Friendly" | "Solid" | "Aggressive" | "Gambit" | "System" | "Sharp" | "Positional")[];
  tagline: string;
  overview: string;
  overviewHu?: string;
  keyIdeas: string[];
  keyIdeasHu?: string[];
  commonTraps: string[];
  commonTrapsHu?: string[];
  pawnStructure: string;
  pawnStructureHu?: string;
  lines: OpeningLine[];
  /** Present on 12-pillar Golden Standard courses (loaded lazily via /api/openings/[slug]) */
  masterclassTier?: "golden-12" | "masterclass" | "starter";
  pawnStructures?: PawnStructureGuide[];
  decisionQuizzes?: PositionalQuiz[];
  modelGames?: AnnotatedModelGame[];
  characteristicEndgames?: CharacteristicEndgame[];
  eloBracketStats?: EloBracketStats | null;
  openingPuzzles?: ChessPuzzle[];
}

export interface EcoOpening {
  eco: string;
  name: string;
  pgn: string;
  uci: string;
  epd: string;
  ply: number;
}

export interface LessonStep {
  id: string;
  type: "explain" | "quiz";
  title: string;
  body: string;
  fen: string;
  orientation?: ColorSide;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
  /** For quiz steps: list of acceptable UCI or SAN moves */
  acceptedMoves?: string[];
  hint?: string;
  successMessage?: string;
  failMessage?: string;
}

export interface CurriculumLesson {
  id: string;
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  tierName: string;
  eloBand: string;
  category: "Fundamentals" | "Openings" | "Tactics" | "Middlegame" | "Endgame" | "Calculation";
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  steps: LessonStep[];
}

export interface MiddlegameModule {
  id: string;
  track: "Pawn Structures" | "Strategic Pillars";
  eloBand: string;
  title: string;
  summary: string;
  fen: string;
  orientation: ColorSide;
  whitePlans: string[];
  blackPlans: string[];
  keyBreaks: string[];
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
  quizPrompt: string;
  acceptedMoves: string[];
  quizHint: string;
  quizExplanation: string;
}

export interface EndgamePosition {
  id: string;
  category: "Basic Checkmates" | "King & Pawn" | "Rook Endgames" | "Minor Piece" | "Queen Endgames";
  eloBand: string;
  title: string;
  objective: "win" | "draw";
  side: ColorSide;
  fen: string;
  technique: string;
  keyRules: string[];
  parMoves?: number;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
}

export interface ChessPuzzle {
  id: string;
  fen: string;
  /** Space-separated UCI moves: first move is opponent setup move (played automatically), then player/opponent alternating */
  moves: string[];
  rating: number;
  themes: string[];
  openingTags?: string[];
  title?: string;
  hint?: string;
  source?: "bundled" | "lichess" | "personal";
}

export type MoveClassification =
  | "book"
  | "brilliant"
  | "great"
  | "best"
  | "good"
  | "inaccuracy"
  | "mistake"
  | "blunder";

export interface EvaluatedMove {
  ply: number;
  moveNumber: number;
  color: ColorSide;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  evalBeforeCp: number;
  evalAfterCp: number;
  mateBefore?: number | null;
  mateAfter?: number | null;
  bestMoveUci: string;
  bestMoveSan?: string;
  bestLineUci?: string[];
  winPctBefore: number;
  winPctAfter: number;
  winPctLoss: number;
  classification: MoveClassification;
  comment: string;
  phase: "opening" | "middlegame" | "endgame";
}

export interface GameReviewResult {
  whiteAccuracy: number;
  blackAccuracy: number;
  openingEco: string;
  openingName: string;
  moves: EvaluatedMove[];
  summary: {
    white: Record<MoveClassification, number>;
    black: Record<MoveClassification, number>;
  };
  phaseAccuracy: {
    white: { opening: number | null; middlegame: number | null; endgame: number | null };
    black: { opening: number | null; middlegame: number | null; endgame: number | null };
  };
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  role: "user" | "admin";
  isAuthenticated: boolean;
  storageMode?: "turso" | "local" | "vercel-temp";
  chesscom_username: string;
  current_elo: number;
  target_elo: number;
  xp: number;
  streak_days: number;
  last_active_date: string;
  tactics_rating: number;
  sound_enabled: number;
  board_theme: string;
  ui_theme: "dark" | "light";
  locale: "hu" | "en";
}

export interface FsrsCard {
  card_id: string;
  course_id: string;
  line_id: string;
  fen: string;
  expected_uci: string;
  stability: number;
  difficulty: number;
  due_at: string;
  reps: number;
  lapses: number;
  state: "new" | "learning" | "review" | "relearning";
}
