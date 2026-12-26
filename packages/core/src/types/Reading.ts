import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";

/** What a wall shows: a time on a day. */
export type Reading = { day: Day; clock: Clock };
