import { noon } from "src/index";
import { readOracle } from "src/laws/readOracle.fixture";
import { expect, test } from "vitest";

const oracle = readOracle();

/** Rows for which Noon does not say what Python says. The first ones are enough to see why. */
const listWrong = <Row extends unknown[]>(
  rows: Row[],
  ask: (row: Row) => unknown,
) =>
  rows.flatMap((row) => {
    const answer = ask(row);

    if (answer === row.at(-1)) {
      return [];
    }

    return [{ row, answer }];
  });

test("the day, as Python says it", () => {
  expect(oracle.day.length).toBe(20_000);

  expect(
    listWrong(oracle.day, ([zone, now]) =>
      noon(zone, { now: () => now }).today(),
    ).slice(0, 5),
  ).toEqual([]);
});

test("a time on a day, as Python counts it", () => {
  expect(oracle.at.length).toBeGreaterThan(30_000);

  expect(
    listWrong(oracle.at, ([zone, day, clock]) =>
      noon(zone).at(day, clock).getTime(),
    ).slice(0, 5),
  ).toEqual([]);
});

test("the next time, as Python counts it", () => {
  expect(oracle.next.length).toBeGreaterThan(7_000);

  expect(
    listWrong(oracle.next, ([zone, now, clock]) =>
      noon(zone, { now: () => now })
        .next(clock)
        .getTime(),
    ).slice(0, 5),
  ).toEqual([]);
});

// These hours begin or end inside an hour that comes twice, so it is quiet, then not for some minutes, and then quiet again. Noon says when the last of it ends.
const TWICE = [
  ["Europe/London", 1540687680000, "01:08", "19:00"],
  ["America/St_Johns", 1793506860000, "01:17", "05:34"],
  ["Africa/Casablanca", 1434245340000, "02:07", "08:00"],
];

test("quiet and until when, as Python counts it, apart from three nights", () => {
  expect(oracle.quiet.length).toBeGreaterThan(11_000);

  const wrong = listWrong(
    oracle.quiet,
    ([zone, now, from, until]) =>
      noon(zone, { now: () => now })
        .quiet({ from, until })
        ?.getTime() ?? null,
  );

  expect(wrong.map(({ row }) => row.slice(0, 4))).toEqual(
    expect.arrayContaining(TWICE),
  );
  expect(wrong.length).toBe(TWICE.length);

  // Python has the first end, and Noon a later one. Nobody is disturbed.
  for (const { row, answer } of wrong) {
    expect(Number(answer)).toBeGreaterThan(Number(row[4]));
  }
});

test("this device without the name of its zone, as Python counts it", () => {
  const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const isHere = ([zone]: [string, ...unknown[]]) => zone === here;

  expect(
    listWrong(oracle.day.filter(isHere), ([, now]) =>
      noon(undefined, { now: () => now }).today(),
    ),
  ).toEqual([]);

  expect(
    listWrong(oracle.at.filter(isHere), ([, day, clock]) =>
      noon().at(day, clock).getTime(),
    ),
  ).toEqual([]);

  expect(
    listWrong(oracle.next.filter(isHere), ([, now, clock]) =>
      noon(undefined, { now: () => now })
        .next(clock)
        .getTime(),
    ),
  ).toEqual([]);
});
