import { createBadCode } from "src/testing/createBadCode.fixture";
import { createGoodCode } from "src/testing/createGoodCode.fixture";
import { stress } from "src/testing/stress";
import { days } from "src/utils/days";
import { noon } from "src/utils/noon";
import { expect, test } from "vitest";

test("finds nothing in what is right, whatever the seed", async () => {
  expect(await stress(createGoodCode(), { runs: 300 })).toEqual([]);
  expect(await stress(createGoodCode(), { runs: 300, seed: 2 })).toEqual([]);
});

test("names each thing that is wrong once, as small as it gets, and with its seed", async () => {
  const found = await stress(createBadCode(), { runs: 200, seed: 7 });

  expect(found).toEqual([
    'today: wrong 43 of 200 times. In Pacific/Nauru at 2032-09-24T12:00:00.000Z it is "2032-09-25", and yours says "2032-09-24". Every wrong answer is right in UTC. (seed 7)',
    'at: wrong 13 of 200 times. In Europe/Berlin it is "12:00" on 2028-10-29 at 2028-10-29T11:00:00.000Z, and yours says 2028-10-29T10:00:00.000Z. (seed 7)',
    'next: wrong 4 of 200 times. In Asia/Jerusalem at 2015-03-26T09:00:00.000Z the next "07:00" is 2015-03-27T04:00:00.000Z, and yours says 2015-03-27T05:00:00.000Z. (seed 7)',
    'nextOn: wrong 4 of 200 times. In UTC at 2029-06-14T00:00:00.000Z the next "12:00" on a thursday is 2029-06-14T12:00:00.000Z, and yours says 2029-06-21T12:00:00.000Z. (seed 7)',
    'isQuiet: wrong 70 of 200 times. In UTC at 2029-02-18T00:00:00.000Z, quiet from "17:00" until "12:00" is true, and yours says false. (seed 7)',
    'quiet: wrong 185 of 200 times. In UTC at 2029-09-25T00:00:00.000Z, with quiet from "12:00" until "00:00", it is not quiet, and yours says 2029-09-25T00:00:00.000Z. (seed 7)',
    "streak: wrong 1 of 200 times. After visits at 2030-09-29T20:13:38.000Z in Asia/Kabul, then 2030-09-30T19:02:11.000Z in Antarctica/McMurdo, then 2030-09-30T19:05:53.000Z in Asia/Kabul, yours says 1, and it was 2 before. They were back within a day, and a flight breaks no streak. (seed 7)",
  ]);
});

test("what is wrong on every day is told with a simple one", async () => {
  const [found] = await stress(
    { at: ({ day, clock }) => Date.parse(`${day}T${clock}:00Z`) + 1 },
    { runs: 5 },
  );

  expect(found).toContain('In UTC it is "00:00" on 2026-01-01 at ');
});

test("what is only wrong behind UTC and late in an hour is told where people know it, and to the minute", async () => {
  const [found] = await stress(
    {
      today: ({ zone, now }) => {
        const { day } = noon(zone);
        const isBehind = day(Date.UTC(2026, 0, 1, 3)) === "2025-12-31";

        if (isBehind && now.getUTCMinutes() >= 30) {
          return "1999-12-31";
        }

        return day(now);
      },
    },
    { runs: 50 },
  );

  expect(found).toMatch(/In America\/New_York at \S+:\d{2}:00\.000Z it is/);
});

test("the same seed finds the same, and another one something else", async () => {
  const { next } = createBadCode();
  const run = (seed: number) => stress({ next }, { runs: 100, seed });

  expect(await run(3)).toEqual(await run(3));
  expect(await run(3)).not.toEqual(await run(4));
});

test("a streak in hours is wrong after few visits", async () => {
  const found = await stress(
    {
      streak: {
        visit: (last: { at: number; count: number } | null, { now }) => {
          const passed = now.getTime() - (last?.at ?? 0);

          if (last === null || passed > 48 * 3_600_000) {
            return { at: now.getTime(), count: 1 };
          }

          if (passed < 24 * 3_600_000) {
            return last;
          }

          return { at: now.getTime(), count: last.count + 1 };
        },
        count: ({ count }) => count,
      },
    },
    { runs: 100 },
  );

  expect(found).toEqual([
    "streak: wrong 88 of 100 times. After visits at 2018-10-16T18:55:24.000Z in Africa/Abidjan, then 2018-10-17T17:04:50.000Z in Africa/Abidjan, yours says 1, and it was 1 before. It is the day after there, so it is one more. (seed 1)",
  ]);
});

test("what throws at once is told with one visit", async () => {
  const [found] = await stress(
    {
      streak: {
        visit: () => {
          throw new Error("no database");
        },
        count: () => 0,
      },
    },
    { runs: 5 },
  );

  expect(found).toMatch(
    /^streak: wrong 5 of 5 times\. After visits at \S+ in \S+, yours throws: Error: no database \(seed 1\)$/,
  );
});

test("a machine that never sleeps is asked as often as you say", async () => {
  let asked = 0;

  await stress(
    {
      today: ({ zone, now }) => {
        asked += 1;

        return noon(zone).day(now);
      },
      at: ({ zone, day, clock }) => {
        asked += 1;

        return noon(zone).at(days.add(day, 0), clock);
      },
    },
    { runs: 25 },
  );

  expect(asked).toBe(50);
});

test("no runs at all would find nothing, so that is refused", async () => {
  const yours = createGoodCode();

  await expect(stress(yours, { runs: 0 })).rejects.toThrow(
    "0 is not a number of runs. Write it like 1000.",
  );
  await expect(stress(yours, { runs: 1.5 })).rejects.toThrow(
    "1.5 is not a number of runs.",
  );
  await expect(stress(yours, { seed: NaN })).rejects.toThrow(
    "NaN is not a seed. Write it like 7.",
  );
  await expect(stress({})).rejects.toThrow("There is nothing to ask in [].");
});
