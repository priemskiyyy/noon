import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";

/** A place and a day to ask about, and the moments and times there. */
export type Scene = {
  zone: string;
  day: Day;
  moments: Date[];
  clocks: Clock[];
};
