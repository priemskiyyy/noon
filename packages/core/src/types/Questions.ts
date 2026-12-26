import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Weekday } from "src/types/Weekday";

/** Everything that `attack` and `stress` can ask your code. */
export type Questions = {
  /** What day is it there? */
  today: { zone: string; now: Date };
  /** When is it this time there, on this day? */
  at: { zone: string; day: Day; clock: Clock };
  /** When is it this time there next? */
  next: { zone: string; now: Date; clock: Clock };
  /** When is it this time there next, on this weekday? */
  nextOn: { zone: string; now: Date; clock: Clock; on: Weekday };
  /** Is it quiet there? */
  isQuiet: { zone: string; now: Date; from: Clock; until: Clock };
  /** Until when is it quiet there? `null` when it is not. */
  quiet: { zone: string; now: Date; from: Clock; until: Clock };
};
