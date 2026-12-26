import fc from "fast-check";
import type { Day } from "src/index";
import { days, is } from "src/index";
import { expect, test } from "vitest";

test("adds days, also over a month, a year and a change of the clocks", () => {
  expect(days.add("2026-12-31", 1)).toBe("2027-01-01");
  expect(days.add("2026-03-01", -1)).toBe("2026-02-28");
  expect(days.add("2028-02-28", 1)).toBe("2028-02-29");
  expect(days.add("2026-03-28", 2)).toBe("2026-03-30");
  expect(days.add("2026-12-25", 0)).toBe("2026-12-25");
});

test("counts the days between two", () => {
  expect(days.between("2026-12-20", "2026-12-25")).toBe(5);
  expect(days.between("2026-12-25", "2026-12-20")).toBe(-5);
  expect(days.between("2026-03-28", "2026-03-30")).toBe(2);
  expect(days.between("2026-12-25", "2026-12-25")).toBe(0);
});

test("knows the weekday", () => {
  const week: Day[] = [
    "2026-12-21",
    "2026-12-22",
    "2026-12-23",
    "2026-12-24",
    "2026-12-25",
    "2026-12-26",
    "2026-12-27",
    "1969-12-31",
  ];

  expect(week.map(days.weekday)).toEqual([
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
    "wednesday",
  ]);
});

test("what was added is between them, and a week later it is the same weekday", () => {
  const day = fc
    .date({
      min: new Date("1000-01-01T00:00:00Z"),
      max: new Date("9999-12-31T00:00:00Z"),
      noInvalidDate: true,
    })
    .map((date) => {
      const text = date.toISOString().slice(0, 10);

      if (!is.day(text)) {
        throw new Error(`${text} is a day.`);
      }

      return text;
    });

  fc.assert(
    fc.property(day, day, (from, to) => {
      const count = days.between(from, to);

      expect(days.add(from, count)).toBe(to);
      expect(days.between(to, from) + count).toBe(0);
      expect(days.weekday(from) === days.weekday(to)).toBe(count % 7 === 0);
    }),
  );
});

test("a day that does not exist is refused", () => {
  const refusal = new RangeError(
    '"2026-02-30" is not a day. Write it like "2026-12-25".',
  );

  expect(() => days.add("2026-02-30", 1)).toThrow(refusal);
  expect(() => days.between("2026-02-30", "2026-12-25")).toThrow(refusal);
  expect(() => days.between("2026-12-25", "2026-02-30")).toThrow(refusal);
  expect(() => days.weekday("2026-02-30")).toThrow(refusal);
});

test("half a day is nothing that can be added", () => {
  for (const count of [0.5, -0.5, Number.NaN, Infinity]) {
    expect(() => days.add("2026-12-25", count)).toThrow(
      new RangeError(`${count} is not a number of days. Write it like 7.`),
    );
  }
});

test("a day that no text can say is refused, and not cut off", () => {
  expect(() => days.add("9999-12-31", 1)).toThrow(
    new RangeError('"+010000-01-01" is not a day. Write it like "2026-12-25".'),
  );
  expect(() => days.add("1000-01-01", -1)).toThrow(
    new RangeError('"0999-12-31" is not a day. Write it like "2026-12-25".'),
  );
  expect(() => days.add("2026-12-25", 1e15)).toThrow(
    new RangeError('"null" is not a day. Write it like "2026-12-25".'),
  );
});
