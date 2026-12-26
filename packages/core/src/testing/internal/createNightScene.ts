import { readWall } from "src/testing/internal/readWall";
import type { Scene } from "src/types/internal/Scene";
import type { Night } from "src/types/Night";
import type { Reading } from "src/types/Reading";
import { UNITS } from "src/utils/constants/UNITS";
import { getStart } from "src/utils/internal/getStart";
import { getTime } from "src/utils/internal/getTime";

const toWall = ({ day, clock }: Reading) => getStart(day) + getTime(clock);

/** What to ask around a night on which the clocks change. */
export const createNightScene = (
  zone: string,
  { moment, from, until }: Night,
): Scene => ({
  zone,
  day: from.day,
  // The day before, the evening, the last minute and the first one, and the day after.
  moments: [-UNITS.d, -4 * UNITS.h, -UNITS.m, 0, UNITS.m, UNITS.d].map(
    (distance) => new Date(moment.getTime() + distance),
  ),
  clocks: [
    from.clock,
    // In the middle of what is skipped, or comes twice.
    readWall((toWall(from) + toWall(until)) / 2).clock,
    until.clock,
    "08:00",
  ],
});
