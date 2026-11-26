export type DayPhase =
  | "morning"
  | "morning_rush"
  | "afternoon"
  | "sunset_rush"
  | "evening";

export interface ClockState {
  dayNumber: number;
  timeOfDay: number;
  speedMultiplier: 1 | 2 | 4;
  paused: boolean;
}

export const DAY_LENGTH_MS = 200_000;

export function createClockState(initial: Partial<ClockState> = {}): ClockState {
  return {
    dayNumber: initial.dayNumber ?? 1,
    timeOfDay: initial.timeOfDay ?? 0,
    speedMultiplier: initial.speedMultiplier ?? 1,
    paused: initial.paused ?? false,
  };
}

export function advanceClock(state: ClockState, deltaMs: number): ClockState {
  if (state.paused || deltaMs <= 0) {
    return state;
  }

  const scaledDelta = deltaMs * state.speedMultiplier;
  const totalDayUnits = state.timeOfDay + scaledDelta / DAY_LENGTH_MS;
  const daysPassed = Math.floor(totalDayUnits);

  return {
    ...state,
    timeOfDay: totalDayUnits - daysPassed,
    dayNumber: state.dayNumber + daysPassed,
  };
}

export function getDayPhase(timeOfDay: number): DayPhase {
  const t = ((timeOfDay % 1) + 1) % 1;
  if (t < 0.2) return "morning";
  if (t < 0.4) return "morning_rush";
  if (t < 0.65) return "afternoon";
  if (t < 0.85) return "sunset_rush";
  return "evening";
}

// maps [0, 1) across 07:30 -> 21:00 cafe operating hours
export function formatClockTime(timeOfDay: number): string {
  const clamped = Math.max(0, Math.min(0.9999, timeOfDay));
  const openMinutes = 7 * 60 + 30;
  const spanMinutes = 13 * 60 + 30;
  const totalMinutes = openMinutes + Math.floor(clamped * spanMinutes);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
