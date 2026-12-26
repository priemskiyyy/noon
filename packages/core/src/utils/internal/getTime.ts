import type { Clock } from "src/types/Clock";
import { readClock } from "src/utils/internal/readClock";
import { refuse } from "src/utils/internal/refuse";

/** How long after midnight a wall shows this. */
export const getTime = (clock: Clock) =>
  readClock(clock) ?? refuse(clock, "a time", '"09:00"');
