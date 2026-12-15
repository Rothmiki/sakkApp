import { describe, expect, it } from "vitest";
import { scheduleFsrsCard, isCardDue } from "@/lib/fsrs";

describe("FSRS Spaced Repetition Scheduler", () => {
  it("schedules new cards with increasing intervals across ratings", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const again = scheduleFsrsCard(null, 1, now);
    const hard = scheduleFsrsCard(null, 2, now);
    const good = scheduleFsrsCard(null, 3, now);
    const easy = scheduleFsrsCard(null, 4, now);

    expect(new Date(again.due_at).getTime()).toBeLessThan(new Date(hard.due_at).getTime());
    expect(new Date(hard.due_at).getTime()).toBeLessThan(new Date(good.due_at).getTime());
    expect(new Date(good.due_at).getTime()).toBeLessThan(new Date(easy.due_at).getTime());
    expect(again.lapses).toBe(1);
    expect(easy.lapses).toBe(0);
  });

  it("grows stability on consecutive Good reviews and drops on Again", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const c1 = scheduleFsrsCard(null, 3, now);
    const c2 = scheduleFsrsCard(c1, 3, now);
    const c3 = scheduleFsrsCard(c2, 1, now);

    expect(c2.stability).toBeGreaterThan(c1.stability);
    expect(c2.reps).toBe(2);
    expect(c3.stability).toBeLessThan(c2.stability);
    expect(c3.state).toBe("relearning");
    expect(isCardDue(c3.due_at, new Date("2026-01-02T00:00:00Z"))).toBe(true);
  });
});
