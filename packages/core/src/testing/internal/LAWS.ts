import type { Expected } from "src/types/internal/Expected";

type Law = { holds: (before: number, after: number) => boolean; why: string };

/** When the count after a visit is right, and what to say when it is not. */
export const LAWS: { [Each in Expected]: Law } = {
  same: {
    holds: (before, after) => after === before,
    why: "It is still the same day there, so the count stays.",
  },
  "one more": {
    holds: (before, after) => after === before + 1,
    why: "It is the day after there, so it is one more.",
  },
  fewer: {
    // Whoever has one day has one again.
    holds: (before, after) => after < Math.max(before, 2),
    why: "They missed a whole day. If yours has freezes, begin with none here.",
  },
  "not fewer": {
    holds: (before, after) => after === before || after === before + 1,
    why: "They were back within a day, and a flight breaks no streak.",
  },
};
