import { describe, expect, it } from "vitest";
import {
  DAY_LENGTH_MS,
  advanceClock,
  createClockState,
  formatClockTime,
  getDayPhase,
} from "../clock";

describe("clock", () => {
  it("rolls over a single day after 200_000ms at 1x speed", () => {
    const start = createClockState({ dayNumber: 1, timeOfDay: 0 });
    const next = advanceClock(start, DAY_LENGTH_MS);
    expect(next.dayNumber).toBe(2);
    expect(next.timeOfDay).toBeCloseTo(0, 6);
  });

  it("handles multi-day rollover cleanly", () => {
    const start = createClockState({ dayNumber: 1, timeOfDay: 0.25 });
    const next = advanceClock(start, 400_000);
    expect(next.dayNumber).toBe(3);
    expect(next.timeOfDay).toBeCloseTo(0.25, 6);
  });

  it("applies speed multipliers and ignores ticks when paused", () => {
    const fast = createClockState({ speedMultiplier: 4, timeOfDay: 0 });
    const advanced = advanceClock(fast, 25_000);
    expect(advanced.timeOfDay).toBeCloseTo(0.5, 6);

    const paused = createClockState({ paused: true, timeOfDay: 0.3 });
    expect(advanceClock(paused, 50_000)).toEqual(paused);
  });

  it("maps timeOfDay to all 5 day phases and formatted clock strings", () => {
    expect(getDayPhase(0.05)).toBe("morning");
    expect(getDayPhase(0.25)).toBe("morning_rush");
    expect(getDayPhase(0.5)).toBe("afternoon");
    expect(getDayPhase(0.7)).toBe("sunset_rush");
    expect(getDayPhase(0.9)).toBe("evening");

    expect(formatClockTime(0)).toBe("07:30");
    expect(formatClockTime(0.5)).toBe("14:15");
    expect(formatClockTime(1)).toBe("20:59");
  });
});
