import { runInNewContext } from "node:vm";
import { noon } from "src/index";
import type { Clock, Day, Visit, Weekday } from "src/index";
import { callUntyped } from "src/utils/callUntyped.fixture";
import { expect, test, vi } from "vitest";

const at = (moment: string) => ({ now: () => Date.parse(moment) });

test("the day there, and the day of another moment there", () => {
  const { day, today } = noon("Asia/Tokyo", at("2026-12-25T16:00:00Z"));

  expect(today()).toBe("2026-12-26");
  expect(day(new Date("2026-12-25T14:59:59.999Z"))).toBe("2026-12-25");
  expect(day(Date.parse("2026-12-25T15:00:00Z"))).toBe("2026-12-26");
  // `Date` would say 1970 for half a millisecond before it.
  expect(noon("UTC").day(-0.5)).toBe("1969-12-31");
});

test("without a clock it is now", () => {
  vi.useFakeTimers({ now: Date.parse("2026-12-25T23:30:00Z") });

  try {
    expect(noon("Europe/Berlin").today()).toBe("2026-12-26");
    expect(noon("Europe/Berlin", {}).today()).toBe("2026-12-26");
    expect(noon("America/New_York").today()).toBe("2026-12-25");
  } finally {
    vi.useRealTimers();
  }
});

test("a place that was made before the clock was replaced follows it", () => {
  const berlin = noon("Europe/Berlin");

  vi.useFakeTimers({ now: Date.parse("1999-12-31T23:30:00Z") });

  try {
    expect(berlin.today()).toBe("2000-01-01");
  } finally {
    vi.useRealTimers();
  }
});

test("a list is not the text in it", () => {
  // `?zone=Europe/Berlin` can be one, in a server that reads the address of a page.
  const berlin = noon("Europe/Berlin", at("2026-12-25T10:00:00Z"));
  const visit = { day: "2026-12-24", zone: ["Europe/Berlin"] };

  expect(() => callUntyped(noon, ["Europe/Berlin"])).toThrow(RangeError);
  expect(() => callUntyped(berlin.visit, visit)).toThrow(RangeError);
  expect(() => callUntyped(berlin.next, ["09:00"])).toThrow(RangeError);
  expect(() => callUntyped(berlin.at, ["2026-12-25"], "09:00")).toThrow(
    RangeError,
  );
  expect(() => callUntyped(berlin.day, null)).toThrow(
    "null is not a moment. Write it like new Date().",
  );
});

test("a time that the clocks skip is the first moment after", () => {
  const berlin = noon("Europe/Berlin");

  const skipped: Clock[] = ["02:00", "02:30", "02:59", "03:00"];

  for (const clock of skipped) {
    expect(berlin.at("2026-03-29", clock).toISOString()).toBe(
      "2026-03-29T01:00:00.000Z",
    );
  }

  expect(berlin.at("2026-03-29", "03:01").toISOString()).toBe(
    "2026-03-29T01:01:00.000Z",
  );
});

test("a time that comes twice is the first one", () => {
  expect(noon("Europe/Berlin").at("2026-10-25", "02:30").toISOString()).toBe(
    "2026-10-25T00:30:00.000Z",
  );
});

test("a day that a country leaves out begins with the one after it", () => {
  const apia = noon("Pacific/Apia");

  expect(apia.at("2011-12-30", "00:00")).toEqual(
    apia.at("2011-12-31", "00:00"),
  );
  expect(apia.at("2011-12-30", "23:59")).toEqual(
    apia.at("2011-12-31", "00:00"),
  );
});

test("on some weekdays only", () => {
  // 11:00 on a Friday.
  const { next } = noon("Europe/Berlin", at("2026-12-25T10:00:00Z"));

  const ask = (clock: "09:00" | "12:00", on: Weekday | Weekday[]) =>
    next(clock, { on }).toISOString();

  expect(ask("12:00", "friday")).toBe("2026-12-25T11:00:00.000Z");
  expect(ask("09:00", "friday")).toBe("2027-01-01T08:00:00.000Z");
  expect(ask("09:00", "saturday")).toBe("2026-12-26T08:00:00.000Z");
  expect(ask("09:00", ["monday", "sunday"])).toBe("2026-12-27T08:00:00.000Z");
});

test("a weekday is found where the clocks go back over midnight", () => {
  // At 00:01 on Sunday it was 23:01 on Saturday again, so the Sunday in a week is eight days ahead.
  expect(
    noon("America/St_Johns", at("2010-11-07T02:45:00Z")).next("00:00", {
      on: "sunday",
    }),
  ).toEqual(new Date("2010-11-14T03:30:00Z"));

  expect(
    noon("Antarctica/Casey", at("2010-03-04T15:30:00Z")).next("00:30", {
      on: "friday",
    }),
  ).toEqual(new Date("2010-03-11T16:30:00Z"));
});

test("quiet hours end on the day before, where the clocks go back over midnight", () => {
  expect(
    noon("Antarctica/Casey", at("2010-03-04T14:30:00Z")).quiet({
      from: "01:00",
      until: "23:30",
    }),
  ).toEqual(new Date("2010-03-04T15:30:00Z"));
});

test("a weekday that is none is refused, and nothing loops for ever", () => {
  const { next } = noon("Europe/Berlin", at("2026-12-25T10:00:00Z"));

  // Weekdays that are not there are not all of them.
  for (const options of [{}, { on: undefined }]) {
    expect(() => callUntyped(next, "09:00", options)).toThrow(
      new RangeError(
        'undefined is not a weekday or a list of them. Write it like "monday".',
      ),
    );
  }

  for (const on of [[], ["mon"], "mon", null, 5]) {
    expect(() => callUntyped(next, "09:00", { on })).toThrow(
      new RangeError(
        `${JSON.stringify(on)} is not a weekday or a list of them. Write it like "monday".`,
      ),
    );
  }

  // One that is right does not hide the one that is wrong.
  expect(() => callUntyped(next, "09:00", { on: ["monday", "mon"] })).toThrow(
    '["monday","mon"] is not a weekday or a list of them',
  );
});

test("between two seconds", () => {
  const early = noon("Europe/Berlin", at("2026-12-25T07:59:59.999Z"));
  const late = noon("Europe/Berlin", at("2026-12-25T08:00:00.000Z"));

  const hours: { from: Clock; until: Clock } = {
    from: "22:00",
    until: "09:00",
  };

  expect(early.next("09:00").toISOString()).toBe("2026-12-25T08:00:00.000Z");
  expect(late.next("09:00").toISOString()).toBe("2026-12-26T08:00:00.000Z");
  expect(early.quiet(hours)?.toISOString()).toBe("2026-12-25T08:00:00.000Z");
  expect(late.quiet(hours)).toBe(null);
});

test("quiet over midnight, and within a day", () => {
  const ask = (
    moment: string,
    from: "22:00" | "13:00",
    until: "08:00" | "15:00",
  ) =>
    noon("Europe/Berlin", at(moment)).quiet({ from, until })?.toISOString() ??
    null;

  expect(ask("2026-12-25T20:59:59Z", "22:00", "08:00")).toBe(null);
  expect(ask("2026-12-25T21:00:00Z", "22:00", "08:00")).toBe(
    "2026-12-26T07:00:00.000Z",
  );
  expect(ask("2026-12-26T01:00:00Z", "22:00", "08:00")).toBe(
    "2026-12-26T07:00:00.000Z",
  );
  expect(ask("2026-12-26T07:00:00Z", "22:00", "08:00")).toBe(null);
  expect(ask("2026-12-26T12:00:00Z", "13:00", "15:00")).toBe(
    "2026-12-26T14:00:00.000Z",
  );
  expect(ask("2026-12-26T14:00:00Z", "13:00", "15:00")).toBe(null);
});

test("quiet before 1970, where moments are below zero", () => {
  const ask = (moment: string) =>
    noon("Europe/Berlin", at(moment))
      .quiet({ from: "22:00", until: "08:00" })
      ?.toISOString() ?? null;

  expect(ask("1965-06-01T20:00:00Z")).toBe(null);
  expect(ask("1965-06-01T21:00:00Z")).toBe("1965-06-02T07:00:00.000Z");
});

test("quiet from a time until the same one is never quiet", () => {
  expect(
    noon("UTC", at("2026-12-25T08:00:00Z")).quiet({
      from: "08:00",
      until: "08:00",
    }),
  ).toBe(null);
});

test("quiet hours whose end the clocks skip end when the clocks have moved", () => {
  // 2026-03-29 01:30 in Berlin, and 02:15 never comes.
  expect(
    noon("Europe/Berlin", at("2026-03-29T00:30:00Z"))
      .quiet({ from: "22:00", until: "02:15" })
      ?.toISOString(),
  ).toBe("2026-03-29T01:00:00.000Z");

  // From 02:55 to 02:58 it is not quiet, and in Chatham those three minutes are skipped.
  expect(
    noon("Pacific/Chatham", { now: () => 1_443_237_720_000 })
      .quiet({ from: "02:58", until: "02:55" })
      ?.getTime(),
  ).toBe(1_443_359_400_000);
});

/** What each visit is, and what the streak is after it. */
const countStreak = (visits: [moment: string, zone: string][]) => {
  let last: Visit | null = null;
  let current = 119;

  return visits.map(([moment, zone]) => {
    const seen = noon(zone, at(moment)).visit(last);

    last = seen.visit;

    if (seen.kind === "missed") {
      current = 1;
    } else if (seen.kind !== "again") {
      current += 1;
    }

    return `${seen.kind} ${current}`;
  });
};

test("a flight does not break a streak", () => {
  expect(
    countStreak([
      ["2026-12-25T23:30:00Z", "Europe/Berlin"],
      ["2026-12-26T04:30:00Z", "America/New_York"],
      ["2026-12-26T20:00:00Z", "America/New_York"],
      ["2026-12-27T20:00:00Z", "America/New_York"],
    ]),
  ).toEqual(["first 120", "again 120", "again 120", "next 121"]);

  expect(
    countStreak([
      ["2026-12-25T07:00:00Z", "America/Los_Angeles"],
      ["2026-12-25T22:00:00Z", "Asia/Tokyo"],
    ]),
  ).toEqual(["first 120", "next 121"]);
});

test("a missed day at home breaks it", () => {
  expect(
    countStreak([
      ["2026-12-25T10:00:00Z", "Europe/Berlin"],
      ["2026-12-27T10:00:00Z", "Europe/Berlin"],
    ]),
  ).toEqual(["first 120", "missed 1"]);
});

test("a day that was there on neither wall is missed, and no other", () => {
  // From 23:59 on 1 June in Los Angeles to 16:01 on 3 June in Tokyo are 24 hours. In Tokyo the first one was on the 2nd.
  const early = noon("America/Los_Angeles", at("2026-06-02T06:59:00Z"));
  const late = noon("Asia/Tokyo", at("2026-06-03T07:01:00Z"));

  expect(late.visit(early.visit(null).visit).kind).toBe("next");

  // On 1 June at 23:30 in New York it was the 2nd in Berlin, and this is the 3rd.
  const evening = noon("America/New_York", at("2026-06-02T03:30:00Z"));
  const morning = noon("Europe/Berlin", at("2026-06-03T06:00:00Z"));

  expect(morning.visit(evening.visit(null).visit).kind).toBe("next");

  // One day more was there for nobody.
  const next = noon("Europe/Berlin", at("2026-06-04T06:00:00Z"));

  expect(next.visit(evening.visit(null).visit)).toMatchObject({
    kind: "missed",
    days: 1,
  });
});

test("a visit says what to keep, and how many days were missed", () => {
  const { visit } = noon("Europe/Berlin", at("2026-12-25T10:00:00Z"));
  const now: Visit = { day: "2026-12-25", zone: "Europe/Berlin" };

  expect(visit(null)).toEqual({ kind: "first", visit: now });
  expect(visit(now)).toEqual({ kind: "again", visit: now });
  expect(visit({ ...now, day: "2026-12-24" })).toEqual({
    kind: "next",
    visit: now,
  });
  expect(visit({ ...now, day: "2026-12-23" })).toEqual({
    kind: "missed",
    days: 1,
    visit: now,
  });
  expect(visit({ ...now, day: "2026-12-20" })).toEqual({
    kind: "missed",
    days: 4,
    visit: now,
  });
});

test("who flew west keeps the later day, and gets the new zone", () => {
  expect(
    noon("America/New_York", at("2026-12-26T04:30:00Z")).visit({
      day: "2026-12-26",
      zone: "Europe/Berlin",
    }),
  ).toEqual({
    kind: "again",
    visit: { day: "2026-12-26", zone: "America/New_York" },
  });
});

test("midnight does not come in the middle of a visit", () => {
  const now = vi.fn(() => Date.parse("2026-12-26T10:00:00Z"));
  const last: Visit = { day: "2026-12-20", zone: "America/New_York" };

  noon("Europe/Berlin", { now }).visit(last);
  expect(now).toHaveBeenCalledTimes(1);
});

test("a wrong zone of the last visit is noticed on the same day", () => {
  const { visit } = noon("Europe/Berlin", at("2026-12-25T10:00:00Z"));

  for (const day of [
    "2026-12-25",
    "2026-12-24",
    "2026-12-20",
  ] satisfies Day[]) {
    expect(() => visit({ day, zone: "Berlin" })).toThrow(
      '"Berlin" is not a time zone.',
    );
  }
});

test("a visit never says to keep a zone that is refused the next time", () => {
  vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({
    calendar: "gregory",
    locale: "en-US",
    numberingSystem: "latn",
    // What an engine says that does not know where it is.
    timeZone: "Etc/Unknown",
  });

  expect(() => noon().visit(null)).toThrow('"Etc/Unknown" is not a time zone.');
});

test("a device that has no name for its zone keeps none", () => {
  // What `TZ=Nowhere/Else` does in Node, against the type.
  vi.stubEnv("TZ", "Nowhere/Else");

  expect(() => noon().visit(null)).toThrow("undefined is not a time zone.");
  vi.unstubAllEnvs();
});

test("this device keeps the name of its zone", () => {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();

  expect(noon().visit(null).visit.zone).toBe(timeZone);
  expect(noon().visit(null).visit.day).toBe(noon().today());
});

test("this device is right without Intl, or with one that does not help", () => {
  // Half an hour off, and no other zone has this one.
  vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(210);

  const isRight = () => {
    const here = noon(undefined, at("2026-12-26T03:00:00Z"));

    expect(here.today()).toBe("2026-12-25");
    expect(here.day(Date.parse("2026-12-26T04:00:00Z"))).toBe("2026-12-26");
    expect(here.at("2026-12-26", "09:00").toJSON()).toBe(
      "2026-12-26T12:30:00.000Z",
    );
    expect(here.next("09:00").toJSON()).toBe("2026-12-26T12:30:00.000Z");
    expect(here.quiet({ from: "22:00", until: "08:00" })?.toJSON()).toBe(
      "2026-12-26T11:30:00.000Z",
    );
  };

  const options = Intl.DateTimeFormat().resolvedOptions();
  const say = vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions");

  // What a browser says that does not know where it is.
  say.mockReturnValue({ ...options, timeZone: "Etc/Unknown" });
  isRight();

  // An engine that names the zone, and has no parts of a date. No other test asks for this zone.
  say.mockReturnValue({ ...options, timeZone: "Pacific/Chatham" });
  vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockImplementation(
    () => {
      throw new TypeError("undefined is not a function");
    },
  );
  isRight();

  vi.stubGlobal("Intl", undefined);
  isRight();
  vi.unstubAllGlobals();
});

test("a place that was made before a flight follows this device", () => {
  // On Android, React Native keeps the offset that the app was started with, and `Intl` follows the phone. Measured on Android 14.
  vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(-60);

  const options = Intl.DateTimeFormat().resolvedOptions();
  const say = vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions");
  // 02:00 on the 26th in Berlin, and 20:00 on the 25th in New York.
  const here = noon(undefined, at("2026-12-26T01:00:00Z"));

  say.mockReturnValue({ ...options, timeZone: "Europe/Berlin" });
  expect(here.today()).toBe("2026-12-26");
  expect(here.day(Date.parse("2026-12-26T01:00:00Z"))).toBe("2026-12-26");
  expect(here.at("2026-12-26", "09:00").toJSON()).toBe(
    "2026-12-26T08:00:00.000Z",
  );
  expect(here.next("09:00").toJSON()).toBe("2026-12-26T08:00:00.000Z");
  expect(here.quiet({ from: "19:00", until: "07:00" })?.toJSON()).toBe(
    "2026-12-26T06:00:00.000Z",
  );

  say.mockReturnValue({ ...options, timeZone: "America/New_York" });
  expect(here.today()).toBe("2026-12-25");
  expect(here.day(Date.parse("2026-12-26T01:00:00Z"))).toBe("2026-12-25");
  expect(here.at("2026-12-26", "09:00").toJSON()).toBe(
    "2026-12-26T14:00:00.000Z",
  );
  expect(here.next("09:00").toJSON()).toBe("2026-12-26T14:00:00.000Z");
  expect(here.quiet({ from: "19:00", until: "07:00" })?.toJSON()).toBe(
    "2026-12-26T12:00:00.000Z",
  );
});

test("who came each day where they were missed none, also where a day was left out", () => {
  // Late on the 30th in Auckland, and early on the 31st in Samoa, which never had the 30th.
  const { visit } = noon("Pacific/Apia", at("2011-12-30T10:30:00Z"));

  expect(visit({ day: "2011-12-29", zone: "Pacific/Auckland" })).toEqual({
    kind: "next",
    visit: { day: "2011-12-31", zone: "Pacific/Apia" },
  });
});

test("a visit on a phone that flew has the day of its new zone", () => {
  // On Android, React Native keeps the offset that the app was started with, and `Intl` follows the phone. Measured on Android 14.
  vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(-60);
  vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({
    calendar: "gregory",
    locale: "en-US",
    numberingSystem: "latn",
    timeZone: "America/New_York",
  });

  // 02:00 on the 26th in Berlin, and 20:00 on the 25th in New York.
  const { visit } = noon(undefined, at("2026-12-26T01:00:00Z"));

  expect(visit({ day: "2026-12-24", zone: "Europe/Berlin" })).toEqual({
    kind: "next",
    visit: { day: "2026-12-25", zone: "America/New_York" },
  });
});

test("wrong text is refused, with an example", () => {
  const berlin = noon("Europe/Berlin");
  const last: Visit = { day: "2026-12-20", zone: "Berlin" };
  const zone = '"Berlin" is not a time zone. Write it like "Europe/Berlin".';
  const time = '"9:00" is not a time. Write it like "09:00".';
  const day = '"2026-02-30" is not a day. Write it like "2026-12-25".';

  expect(() => noon("Berlin")).toThrow(new RangeError(zone));
  expect(() => berlin.visit(last)).toThrow(new RangeError(zone));
  expect(() => berlin.at("2026-02-30", "09:00")).toThrow(new RangeError(day));
  expect(() => berlin.visit({ ...last, day: "2026-02-30" })).toThrow(
    new RangeError(day),
  );
  expect(() => callUntyped(berlin.at, "2026-12-25", "9:00")).toThrow(
    new RangeError(time),
  );
  expect(() => callUntyped(berlin.next, "9:00")).toThrow(new RangeError(time));

  for (const hours of [
    { from: "9:00", until: "10:00" },
    { from: "08:00", until: "9:00" },
  ]) {
    expect(() => callUntyped(berlin.quiet, hours)).toThrow(
      new RangeError(time),
    );
  }
});

test("null is no zone, and not this device", () => {
  // A database gives this.
  expect(() => callUntyped(noon, null)).toThrow(
    new RangeError('null is not a time zone. Write it like "Europe/Berlin".'),
  );
});

test("a moment that is none is refused", () => {
  const refusal = new RangeError(
    "NaN is not a moment. Write it like new Date().",
  );

  for (const zone of ["Europe/Berlin", undefined]) {
    const broken = zone === undefined ? noon() : noon(zone);

    const late =
      zone === undefined
        ? noon(undefined, { now: () => Number.NaN })
        : noon(zone, { now: () => Number.NaN });

    expect(() => broken.day(new Date(Number.NaN))).toThrow(refusal);
    expect(() => broken.day(Infinity)).toThrow(RangeError);
    expect(() => late.today()).toThrow(refusal);
    expect(() => late.next("09:00")).toThrow(refusal);
    expect(() => late.quiet({ from: "22:00", until: "08:00" })).toThrow(
      refusal,
    );
    expect(() => late.visit(null)).toThrow(refusal);
  }
});

test("a moment that is a text is refused, and not read", () => {
  // JSON gives this for a date.
  for (const text of ["2026-12-25T10:00:00.000Z", "1766656800000"]) {
    for (const place of [noon("Europe/Berlin"), noon()]) {
      expect(() => callUntyped(place.day, text)).toThrow(
        new RangeError(`"${text}" is not a moment. Write it like new Date().`),
      );
    }
  }
});

test("a zone that got lost is refused, and not taken from this machine", () => {
  const { visit } = noon("Europe/Berlin", at("2026-12-25T10:00:00Z"));

  const example =
    'is not a visit. Write it like { day: "2026-12-25", zone: "Europe/Berlin" }.';

  // An old row of a database gives the second and the third, and no row at all the first.
  expect(() => callUntyped(visit, undefined)).toThrow(
    new RangeError(`undefined ${example}`),
  );
  expect(() => callUntyped(visit, { day: "2026-12-20" })).toThrow(
    new RangeError(`{"day":"2026-12-20"} ${example}`),
  );
  expect(() => callUntyped(visit, { day: "2026-12-20", zone: null })).toThrow(
    new RangeError(`{"day":"2026-12-20","zone":null} ${example}`),
  );
  expect(() => callUntyped(visit, { zone: "Europe/Berlin" })).toThrow(
    new RangeError(`{"zone":"Europe/Berlin"} ${example}`),
  );
});

test("a moment before the year 1000 or after 9999 is refused, and not moved into the last century", () => {
  for (const place of [noon("Europe/Berlin"), noon("UTC"), noon()]) {
    for (const moment of ["0050-06-01", "-000001-06-01", "+010000-06-01"]) {
      expect(() => place.day(new Date(moment))).toThrow(
        /^-?\d+ is not a moment\. Write it like new Date\(\)\.$/,
      );
    }
  }

  expect(noon("UTC").day(new Date("1000-01-01T00:00:00Z"))).toBe("1000-01-01");
  expect(noon("UTC").day(new Date("9999-12-31T23:59:59.999Z"))).toBe(
    "9999-12-31",
  );
  // Still in the year 999 there.
  expect(() =>
    noon("America/New_York").day(new Date("1000-01-01T00:00:00Z")),
  ).toThrow('"0999-12-31" is not a day.');
});

test("a date of another realm is one, as those of files are in Jest", () => {
  expect(
    callUntyped(noon("UTC").day, runInNewContext('new Date("2026-12-25")')),
  ).toBe("2026-12-25");
});

test("many made-up zones do not fill the memory", () => {
  const create = vi.spyOn(Intl, "DateTimeFormat");

  // Every one of them is a name that `Intl` takes.
  const offsets = ["+", "-"].flatMap((sign) =>
    Array.from({ length: 1_000 }, (_, index) => {
      const hours = `${Math.floor(index / 60) + 1}`.padStart(2, "0");

      return `${sign}${hours}:${`${index % 60}`.padStart(2, "0")}`;
    }),
  );

  const countMade = (zone = "") => {
    const before = create.mock.calls.length;

    noon(zone).today();

    return create.mock.calls.length - before;
  };

  for (const zone of offsets) {
    countMade(zone);
  }

  // The last one is still there, and the first one was forgotten.
  expect(countMade(offsets.at(-1))).toBe(0);
  expect(countMade(offsets[0])).toBe(1);
});

test("a zone whose offset has seconds, as Python counts it", () => {
  const monrovia = noon("Africa/Monrovia");

  // Until 1972 it was 44 minutes and 30 seconds behind.
  expect(monrovia.at("1971-06-01", "12:00").toISOString()).toBe(
    "1971-06-01T12:44:30.000Z",
  );
  expect(monrovia.day(new Date("1971-06-01T00:44:29.999Z"))).toBe("1971-05-31");
  expect(monrovia.day(new Date("1971-06-01T00:44:30.000Z"))).toBe("1971-06-01");
});
