import { readOracle } from "src/laws/readOracle.fixture";
import { nights } from "src/testing/nights";
import type { Night } from "src/types/Night";
import { noon } from "src/utils/noon";
import { expect, test } from "vitest";

test("the two nights of Berlin", () => {
  expect(nights("Europe/Berlin", 2026)).toEqual([
    {
      kind: "skipped",
      moment: new Date("2026-03-29T01:00:00.000Z"),
      from: { day: "2026-03-29", clock: "02:00" },
      until: { day: "2026-03-29", clock: "03:00" },
    },
    {
      kind: "repeated",
      moment: new Date("2026-10-25T01:00:00.000Z"),
      from: { day: "2026-10-25", clock: "02:00" },
      until: { day: "2026-10-25", clock: "03:00" },
    },
  ]);
});

test("a night of half an hour, one at midnight, and a whole day", () => {
  const [half] = nights("Australia/Lord_Howe", 2026);
  const [midnight] = nights("Africa/Cairo", 2026);
  const day = nights("Pacific/Apia", 2011).at(-1);

  expect(half).toMatchObject({
    from: { day: "2026-04-05", clock: "01:30" },
    until: { day: "2026-04-05", clock: "02:00" },
  });
  expect(midnight).toMatchObject({
    kind: "skipped",
    from: { day: "2026-04-24", clock: "00:00" },
    until: { day: "2026-04-24", clock: "01:00" },
  });
  expect(day).toMatchObject({
    kind: "skipped",
    from: { day: "2011-12-30", clock: "00:00" },
    until: { day: "2011-12-31", clock: "00:00" },
  });
});

test("Morocco changes its clocks for Ramadan as well", () => {
  expect(nights("Africa/Casablanca", 2014).map(({ kind }) => kind)).toEqual([
    "skipped",
    "repeated",
    "skipped",
    "repeated",
  ]);
});

test("a night at the end of the year belongs to that year alone", () => {
  expect(nights("Asia/Dhaka", 2009).at(-1)).toMatchObject({
    kind: "repeated",
    from: { day: "2009-12-31", clock: "23:00" },
    until: { day: "2010-01-01", clock: "00:00" },
  });
  expect(nights("Asia/Dhaka", 2010)).toEqual([]);

  // The first hour of the year, which the clocks skip.
  expect(nights("America/Lima", 1994).at(0)).toMatchObject({
    kind: "skipped",
    from: { day: "1994-01-01", clock: "00:00" },
    until: { day: "1994-01-01", clock: "01:00" },
  });
  expect(nights("America/Lima", 1993)).toEqual([]);

  // In UTC, the one was in the year after and the other in the year before.
  expect(nights("America/Managua", 1996).at(-1)).toMatchObject({
    moment: new Date("1997-01-01T05:00:00Z"),
    from: { day: "1996-12-31", clock: "23:00" },
  });
  expect(nights("Asia/Hovd", 1978).at(0)).toMatchObject({
    moment: new Date("1977-12-31T18:00:00Z"),
    from: { day: "1978-01-01", clock: "00:00" },
  });
});

test("where nobody touches the clocks there are none", () => {
  expect(nights("Asia/Tokyo", 2026)).toEqual([]);
  expect(nights("UTC", 2026)).toEqual([]);
});

const isWrongIn =
  (zone: string) =>
  ({ kind, moment, from }: Night) => {
    const first = noon(zone).at(from.day, from.clock);

    if (kind === "skipped") {
      return first.getTime() !== moment.getTime();
    }

    return first >= moment;
  };

test.each([2010, 2011, 2014, 2026])(
  "a skipped time is the moment of the change, and a repeated one comes before it, in %i",
  (year) => {
    for (const zone of readOracle().zones) {
      expect(nights(zone, year).filter(isWrongIn(zone)), zone).toEqual([]);
    }
  },
);

test("a year that is none is refused", () => {
  expect(nights("Europe/Berlin", 1000)).toEqual([]);
  expect(nights("Europe/Berlin", 9999)).toHaveLength(2);

  for (const year of [26, 999, 2026.5, Number.NaN, 10_000]) {
    expect(() => nights("Europe/Berlin", year)).toThrow(
      new RangeError(`${year} is not a year. Write it like 2026.`),
    );
  }

  expect(() => nights("Berlin", 2026)).toThrow('"Berlin" is not a time zone.');
});
