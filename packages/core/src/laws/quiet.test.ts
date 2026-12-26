import fc from "fast-check";
import { noon } from "src/index";
import type { Clock } from "src/index";
import { readOracle } from "src/laws/readOracle.fixture";
import { RUNS } from "src/laws/runs.fixture";
import { toClock } from "src/laws/toClock.fixture";
import { expect, test } from "vitest";

const { at, zones } = readOracle();

const zone = fc.constantFrom(...zones);
const clock = fc.integer({ min: 0, max: 1_439 }).map(toClock);

/** Often close to a change of the clocks, as the rows of the oracle are. */
const moment = fc.oneof(
  fc.integer({ min: Date.UTC(2010, 0), max: Date.UTC(2027, 0) }),
  fc
    .tuple(
      fc.constantFrom(...at),
      fc.integer({ min: -2 * 86_400_000, max: 2 * 86_400_000 }),
    )
    .map(([row, distance]) => row[3] + distance),
);

/** What the wall shows, asked of `Intl` directly and not of Noon. */
const readWall = (place: string, now: number) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: place,
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);

const isWithin = (time: string, from: Clock, until: Clock) => {
  if (from <= until) {
    return from <= time && time < until;
  }

  return time >= from || time < until;
};

test("it is quiet exactly when the wall says so, and it ends later, when it is not", () => {
  fc.assert(
    fc.property(zone, moment, clock, clock, (place, now, from, until) => {
      const end = noon(place, { now: () => now }).quiet({ from, until });

      expect(end !== null).toBe(isWithin(readWall(place, now), from, until));

      if (end !== null) {
        expect(end.getTime()).toBeGreaterThan(now);
        expect(isWithin(readWall(place, end.getTime()), from, until)).toBe(
          false,
        );
      }
    }),
    { numRuns: RUNS },
  );
});

test("the next time is after now, and nothing between them shows it", () => {
  fc.assert(
    fc.property(zone, moment, clock, (place, now, wanted) => {
      const next = noon(place, { now: () => now })
        .next(wanted)
        .getTime();

      expect(next).toBeGreaterThan(now);
      // A day has 25 hours at most, apart from the one that a country leaves out.
      expect(next - now).toBeLessThanOrEqual(49 * 3_600_000);
      expect(
        noon(place, { now: () => next })
          .next(wanted)
          .getTime(),
      ).not.toBe(next);
    }),
    { numRuns: RUNS },
  );
});
