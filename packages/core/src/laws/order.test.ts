import { noon } from "src/index";
import type { Day } from "src/index";
import { readOracle } from "src/laws/readOracle.fixture";
import { toClock } from "src/laws/toClock.fixture";
import { expect, test } from "vitest";

const { zones } = readOracle();

// The clocks go forward, back, at midnight, by half an hour, and by a whole day.
const NIGHTS: Day[] = [
  "2026-03-08",
  "2026-03-29",
  "2026-04-05",
  "2026-04-24",
  "2026-10-04",
  "2026-10-25",
  "2026-11-01",
  "2011-12-30",
];

const MINUTES = Array.from({ length: 1_440 }, (_, minutes) => toClock(minutes));

test.each(NIGHTS)(
  "a later time of the same day is never an earlier moment, on %s",
  (day) => {
    for (const zone of zones) {
      const { at } = noon(zone);
      const moments = MINUTES.map((clock) => at(day, clock).getTime());

      expect(
        moments.filter((moment, index) => moment < (moments[index - 1] ?? 0)),
        zone,
      ).toEqual([]);
    }
  },
);
