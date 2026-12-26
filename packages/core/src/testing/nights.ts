import { readWall } from "src/testing/internal/readWall";
import type { Night } from "src/types/Night";
import type { Wall } from "src/types/Wall";
import { UNITS } from "src/utils/constants/UNITS";
import { getWall } from "src/utils/internal/getWall";
import { refuse } from "src/utils/internal/refuse";

const readOffset = (wall: Wall, moment: number) => wall(moment) - moment;

/** The first moment with another offset than `early` has. In whole seconds, as a wall shows no less. */
const findChange = (wall: Wall, early: number, late: number): number => {
  if (late - early <= UNITS.s) {
    return late;
  }

  const middle = early + Math.floor((late - early) / UNITS.s / 2) * UNITS.s;

  if (readOffset(wall, middle) === readOffset(wall, early)) {
    return findChange(wall, middle, late);
  }

  return findChange(wall, early, middle);
};

/**
 * The nights on which the clocks of a zone change, in one year there. Most zones have two or none, and a few have four. Your tests are worth most on these.
 *
 * @example
 * ```ts
 * const [spring] = nights("Europe/Berlin", 2026);
 * // {
 * //   kind: "skipped",
 * //   moment: 2026-03-29T01:00:00.000Z,
 * //   from: { day: "2026-03-29", clock: "02:00" },
 * //   until: { day: "2026-03-29", clock: "03:00" },
 * // }
 * ```
 */
export const nights = (zone: string, year: number): Night[] => {
  if (!Number.isInteger(year) || year < 1000 || year > 9999) {
    return refuse(year, "a year", "2026");
  }

  const wall = getWall(zone);
  // A day more on both ends, for a change at midnight.
  const start = Date.UTC(year, 0, 0) - readOffset(wall, Date.UTC(year, 0, 0));
  const found: Night[] = [];

  let before = readOffset(wall, start);

  // From midnight to midnight there, or an hour beside it.
  for (let index = 1; index <= 368; index += 1) {
    const late = start + index * UNITS.d;
    const after = readOffset(wall, late);

    if (after !== before) {
      const moment = findChange(wall, late - UNITS.d, late);

      found.push({
        kind: after > before ? "skipped" : "repeated",
        moment: new Date(moment),
        from: readWall(moment + Math.min(before, after)),
        until: readWall(moment + Math.max(before, after)),
      });
    }

    before = after;
  }

  return found.filter(({ from }) => from.day.startsWith(`${year}`));
};
