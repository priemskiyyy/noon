import fc from "fast-check";
import { noon } from "src/index";
import { readOracle } from "src/laws/readOracle.fixture";
import { RUNS } from "src/laws/runs.fixture";
import { expect, test } from "vitest";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const { zones } = readOracle();
const zone = fc.constantFrom(...zones);

/** The first visit and all that come after it, each so many hours later, and maybe somewhere else. */
const lives = (gap: fc.Arbitrary<number>) =>
  fc.record({
    start: fc.integer({ min: Date.UTC(2024, 0), max: Date.UTC(2027, 0) }),
    home: zone,
    visits: fc.array(fc.record({ gap, flight: fc.option(zone) }), {
      minLength: 1,
      maxLength: 40,
    }),
  });

test("who comes again within 23 hours never misses a day, wherever they fly", () => {
  fc.assert(
    fc.property(
      lives(fc.double({ min: 0.1, max: 23, noNaN: true })),
      ({ start, home, visits }) => {
        let moment = start;
        let here = home;
        let last = noon(here, { now: () => moment }).visit(null).visit;

        for (const { gap, flight } of visits) {
          moment += gap * HOUR;
          here = flight ?? here;

          const seen = noon(here, { now: () => moment }).visit(last);

          expect(seen.kind).not.toBe("missed");
          // A day never goes back, and the zone is always the new one.
          expect(seen.visit.day >= last.day).toBe(true);
          expect(seen.visit.zone).toBe(here);
          last = seen.visit;
        }
      },
    ),
    { numRuns: RUNS },
  );
});

test("who stays at home and misses days has missed them, and as many", () => {
  fc.assert(
    fc.property(
      zone,
      fc.integer({ min: 0, max: 3 * 365 }),
      fc.integer({ min: 2, max: 30 }),
      (home, day, gap) => {
        // Around noon there, so that no change of the clocks moves it into another day.
        const start = noon(home)
          .at(noon(home).day(Date.UTC(2024, 0, 1, 12) + day * DAY), "12:00")
          .getTime();

        const { visit } = noon(home, { now: () => start }).visit(null);

        const seen = noon(home, { now: () => start + gap * DAY }).visit(visit);

        expect(seen).toMatchObject({ kind: "missed", days: gap - 1 });
      },
    ),
    { numRuns: RUNS },
  );
});

test("whatever happens, a day is missed only where it is missed in both places", () => {
  fc.assert(
    fc.property(
      zone,
      zone,
      fc.integer({ min: Date.UTC(2024, 0), max: Date.UTC(2027, 0) }),
      fc.integer({ min: 0, max: 10 * DAY }),
      (before, after, start, gap) => {
        const { visit: last } = noon(before, { now: () => start }).visit(null);
        const now = { now: () => start + gap };
        const seen = noon(after, now).visit(last);

        // The days themselves, on each of the two walls. Noon has to do with the first day alone, and here both moments are known.
        const missed = [before, after].map((place) => {
          const { day } = noon(place);

          return (
            (Date.parse(day(start + gap)) - Date.parse(day(start))) / DAY - 1
          );
        });

        const fewest = Math.max(0, Math.min(...missed));

        if (seen.kind !== "missed") {
          // It may forgive one, and never two.
          expect(fewest).toBeLessThanOrEqual(1);

          return;
        }

        expect(seen.days).toBeLessThanOrEqual(fewest);
        expect(seen.days).toBeGreaterThanOrEqual(fewest - 1);
      },
    ),
    { numRuns: RUNS },
  );
});
