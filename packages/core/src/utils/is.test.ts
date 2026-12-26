import { is } from "src/index";
import { expect, test } from "vitest";

test("a day exists", () => {
  expect(
    ["2026-12-25", "2028-02-29", "1000-01-01", "9999-12-31"].map(is.day),
  ).toEqual([true, true, true, true]);
});

test.each([
  "2026-02-30",
  "2026-02-29",
  "2026-04-31",
  "2026-00-10",
  "2026-13-01",
  "2026-2-3",
  "26-02-03",
  "2026-02-03T00:00",
  "2026-02-03\n",
  "+002026-02-03",
  // Somebody wrote the year with two digits, and something else filled it up.
  "0026-12-25",
  "10000-01-01",
  "",
])("%j is no day", (text) => {
  expect(is.day(text)).toBe(false);
});

test("a time is on the wall", () => {
  expect(["00:00", "09:00", "23:59"].map(is.clock)).toEqual([true, true, true]);
});

test.each(["9:00", "24:00", "09:60", "09:00:00", "0900", "09:00\n", "٠٩:٠٠"])(
  "%j is no time",
  (text) => {
    expect(is.clock(text)).toBe(false);
  },
);

test("a zone is one that this engine knows", () => {
  expect(
    ["Europe/Berlin", "Europe/Kyiv", "UTC", "America/St_Johns"].map(is.zone),
  ).toEqual([true, true, true, true]);
  expect(["Berlin", "Mars/Base", "", "Europe/Berlin "].map(is.zone)).toEqual([
    false,
    false,
    false,
    false,
  ]);
});

test("a weekday has its whole name", () => {
  const right = ["monday", "tuesday", "wednesday", "thursday", "friday"];

  expect([...right, "saturday", "sunday"].every(is.weekday)).toBe(true);
  expect(["Monday", "mon", "", "montag", "monday "].some(is.weekday)).toBe(
    false,
  );
});

test("it never throws, whatever it gets", () => {
  const hostile = {
    toString: () => {
      throw new Error("no");
    },
  };

  const things: unknown[] = [
    undefined,
    null,
    5,
    Number.NaN,
    5n,
    Symbol("day"),
    [],
    ["09:00"],
    {},
    hostile,
    Object.create(null),
    new Date(),
    () => "09:00",
    "x".repeat(1_000_000),
  ];

  for (const thing of things) {
    expect([
      is.clock(thing),
      is.day(thing),
      is.duration(thing),
      is.weekday(thing),
      is.zone(thing),
    ]).toEqual([false, false, false, false, false]);
  }
});
