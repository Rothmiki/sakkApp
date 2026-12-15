/**
 * Clean FSRS-4.5 inspired Spaced Repetition Scheduler for Chess Opening Lines & Blunder Cards.
 * Ratings: 1 = Again (forgot), 2 = Hard (needed hint), 3 = Good (correct), 4 = Easy (instant)
 */

export type FsrsRating = 1 | 2 | 3 | 4;

export interface FsrsState {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: "new" | "learning" | "review" | "relearning";
  due_at: string;
}

const INITIAL_STABILITY: Record<FsrsRating, number> = {
  1: 0.4,
  2: 0.9,
  3: 2.4,
  4: 5.8,
};

const INITIAL_DIFFICULTY: Record<FsrsRating, number> = {
  1: 7.2,
  2: 6.1,
  3: 4.9,
  4: 3.4,
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function scheduleFsrsCard(
  prev: Partial<FsrsState> | null,
  rating: FsrsRating,
  now: Date = new Date()
): FsrsState {
  const isNew = !prev || prev.reps === undefined || prev.reps === 0;

  let stability: number;
  let difficulty: number;
  let reps: number;
  let lapses: number;
  let state: FsrsState["state"];
  let intervalDays: number;

  if (isNew) {
    stability = INITIAL_STABILITY[rating];
    difficulty = INITIAL_DIFFICULTY[rating];
    reps = 1;
    lapses = rating === 1 ? 1 : 0;
    state = rating === 1 ? "learning" : "review";
    intervalDays =
      rating === 1 ? 0.01 : rating === 2 ? 0.5 : rating === 3 ? 1 : 4;
  } else {
    const oldS = Math.max(0.2, prev.stability ?? 1.0);
    const oldD = clamp(prev.difficulty ?? 5.0, 1, 10);
    reps = (prev.reps ?? 0) + 1;
    lapses = (prev.lapses ?? 0) + (rating === 1 ? 1 : 0);

    // Update difficulty mean-reverting toward 5
    const deltaD = (3 - rating) * 0.75;
    difficulty = clamp(oldD + deltaD + 0.05 * (5 - oldD), 1, 10);

    if (rating === 1) {
      stability = Math.max(0.3, oldS * 0.35);
      state = "relearning";
      intervalDays = 0.01; // ~15 minutes
    } else {
      const factor =
        rating === 2 ? 1.25 : rating === 3 ? 2.1 - (difficulty - 1) * 0.09 : 2.9 - (difficulty - 1) * 0.08;
      stability = Math.max(0.5, oldS * Math.max(1.15, factor));
      state = "review";
      intervalDays = Math.min(365, Math.max(1, Math.round(stability)));
    }
  }

  const dueDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    stability: Number(stability.toFixed(2)),
    difficulty: Number(difficulty.toFixed(2)),
    reps,
    lapses,
    state,
    due_at: dueDate.toISOString(),
  };
}

export function isCardDue(dueAtIso: string, now: Date = new Date()): boolean {
  return new Date(dueAtIso).getTime() <= now.getTime();
}
