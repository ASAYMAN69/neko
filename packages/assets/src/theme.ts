export const dayPhaseTints = {
  morning: { overlay: "rgba(255, 245, 224, 0.12)", ambient: "#FFF6E5", lampOpacity: 0.15 },
  morning_rush: { overlay: "rgba(255, 238, 210, 0.14)", ambient: "#FFEFD6", lampOpacity: 0.2 },
  afternoon: { overlay: "rgba(255, 252, 245, 0.04)", ambient: "#FFFDF8", lampOpacity: 0.1 },
  sunset_rush: { overlay: "rgba(255, 166, 120, 0.2)", ambient: "#FFD2B3", lampOpacity: 0.65 },
  evening: { overlay: "rgba(44, 34, 72, 0.28)", ambient: "#3E3266", lampOpacity: 0.95 },
} as const;

export type DayPhaseTint = keyof typeof dayPhaseTints;
