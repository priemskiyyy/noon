import { attack } from "src/testing/attack";
import { createBadCode } from "src/testing/createBadCode.fixture";
import { createGoodCode } from "src/testing/createGoodCode.fixture";
import { ask } from "src/testing/internal/ask";
import { findFirstEnd } from "src/testing/internal/findFirstEnd";
import { findNextLater } from "src/testing/internal/findNextLater";
import type { Answerer } from "src/types/Answerer";
import type { Day } from "src/types/Day";
import type { Questions } from "src/types/Questions";
import type { Seen } from "src/types/Seen";
import type { Streak } from "src/types/Streak";
import type { Visit } from "src/types/Visit";
import { callUntyped } from "src/utils/callUntyped.fixture";
import { days } from "src/utils/days";
import { getWall } from "src/utils/internal/getWall";
import { noon } from "src/utils/noon";
import { expect, test, vi } from "vitest";

const DAY = 86_400_000;

test("finds nothing in what is right", async () => {
  expect(await attack(createGoodCode())).toEqual([]);
});

test("says what is wrong, where, and with which streak", async () => {
  expect(await attack(createBadCode())).toEqual([
    'today, on an ordinary day: wrong 22 of 60 times. In Pacific/Pago_Pago at 2026-01-16T10:30:00.000Z it is "2026-01-15", and yours says "2026-01-16". Every wrong answer is right in UTC.',
    'today, on a night when the clocks go forward: wrong 12 of 30 times. In America/New_York at 2026-03-08T03:00:00.000Z it is "2026-03-07", and yours says "2026-03-08". Every wrong answer is right in UTC.',
    'today, on a night when the clocks go back: wrong 11 of 30 times. In America/New_York at 2026-11-01T02:00:00.000Z it is "2026-10-31", and yours says "2026-11-01". Every wrong answer is right in UTC.',
    'today, on a day that a country leaves out: wrong 5 of 6 times. In Pacific/Apia at 2011-12-30T06:00:00.000Z it is "2011-12-29", and yours says "2011-12-30". Every wrong answer is right in UTC.',
    'at, on a night when the clocks go forward: wrong 10 of 20 times. In Europe/Berlin it is "03:00" on 2026-03-29 at 2026-03-29T01:00:00.000Z, and yours says 2026-03-29T02:00:00.000Z.',
    'at, on a night when the clocks go back: wrong 6 of 20 times. In Europe/Berlin it is "03:00" on 2026-10-25 at 2026-10-25T02:00:00.000Z, and yours says 2026-10-25T01:00:00.000Z.',
    'next, on a night when the clocks go forward: wrong 20 of 120 times. In Europe/Berlin at 2026-03-28T21:00:00.000Z the next "03:00" is 2026-03-29T01:00:00.000Z, and yours says 2026-03-29T02:00:00.000Z.',
    'next, on a night when the clocks go back: wrong 45 of 120 times. In Europe/Berlin at 2026-10-24T01:00:00.000Z the next "03:00" is 2026-10-25T02:00:00.000Z, and yours says 2026-10-25T01:00:00.000Z.',
    'nextOn, on an ordinary day: wrong 120 of 900 times. In Pacific/Pago_Pago at 2026-01-15T11:00:00.000Z the next "07:59" on a thursday is 2026-01-15T18:59:00.000Z, and yours says 2026-01-22T18:59:00.000Z.',
    'nextOn, on a night when the clocks go forward: wrong 51 of 360 times. In Europe/Berlin at 2026-03-28T01:00:00.000Z the next "02:00" on a sunday is 2026-03-29T01:00:00.000Z, and yours says 2026-03-29T00:00:00.000Z.',
    'nextOn, on a night when the clocks go back: wrong 52 of 360 times. In Europe/Berlin at 2026-10-24T01:00:00.000Z the next "02:00" on a sunday is 2026-10-25T00:00:00.000Z, and yours says 2026-10-25T01:00:00.000Z.',
    'nextOn, on a day that a country leaves out: wrong 4 of 72 times. In Pacific/Apia at 2011-12-30T10:00:00.000Z the next "12:00" on a saturday is 2011-12-30T22:00:00.000Z, and yours says 2012-01-06T22:00:00.000Z.',
    'isQuiet, on an ordinary day: wrong 36 of 300 times. In Pacific/Pago_Pago at 2026-01-15T11:00:00.000Z, quiet from "22:00" until "08:00" is true, and yours says false.',
    'isQuiet, on a night when the clocks go forward: wrong 28 of 120 times. In Europe/Berlin at 2026-03-28T01:00:00.000Z, quiet from "22:00" until "08:00" is true, and yours says false.',
    'isQuiet, on a night when the clocks go back: wrong 30 of 120 times. In Europe/Berlin at 2026-10-24T01:00:00.000Z, quiet from "22:00" until "08:00" is true, and yours says false.',
    'isQuiet, on a day that a country leaves out: wrong 7 of 24 times. In Pacific/Apia at 2011-12-29T10:00:00.000Z, quiet from "22:00" until "08:00" is true, and yours says false. Every wrong answer is right in UTC.',
    'quiet, on an ordinary day: wrong 300 of 300 times. In Pacific/Pago_Pago at 2026-01-15T11:00:00.000Z, quiet from "00:00" until "07:59" ends at 2026-01-15T18:59:00.000Z, and yours says 2026-01-15T07:59:00.000Z.',
    'quiet, on a night when the clocks go forward: wrong 120 of 120 times. In Europe/Berlin at 2026-03-28T01:00:00.000Z, quiet from "02:00" until "02:30" ends at 2026-03-28T01:30:00.000Z, and yours says 2026-03-28T02:30:00.000Z.',
    'quiet, on a night when the clocks go back: wrong 120 of 120 times. In Europe/Berlin at 2026-10-24T01:00:00.000Z, with quiet from "02:00" until "02:30", it is not quiet, and yours says 2026-10-24T02:30:00.000Z.',
    'quiet, on a day that a country leaves out: wrong 24 of 24 times. In Pacific/Apia at 2011-12-29T10:00:00.000Z, quiet from "00:00" until "12:00" ends at 2011-12-29T22:00:00.000Z, and yours says 2011-12-29T12:00:00.000Z.',
    "streak, on a flight to the east: After visits at 2026-06-02T06:00:00.000Z in America/Los_Angeles, then 2026-06-03T06:00:00.000Z in America/Los_Angeles, then 2026-06-04T06:00:00.000Z in America/Los_Angeles, then 2026-06-04T18:00:00.000Z in Asia/Tokyo, yours says 1, and it was 3 before. They were back within a day, and a flight breaks no streak.",
    "streak, on a flight to the west: After visits at 2026-05-31T15:30:00.000Z in Asia/Tokyo, then 2026-06-01T15:30:00.000Z in Asia/Tokyo, then 2026-06-02T15:30:00.000Z in Asia/Tokyo, then 2026-06-03T01:30:00.000Z in America/Los_Angeles, yours says 1, and it was 3 before. They were back within a day, and a flight breaks no streak.",
    "streak, on a flight there and back: After visits at 2026-05-31T23:00:00.000Z in Asia/Tokyo, then 2026-06-01T23:00:00.000Z in Asia/Tokyo, then 2026-06-02T23:00:00.000Z in Asia/Tokyo, then 2026-06-04T06:00:00.000Z in America/Los_Angeles, then 2026-06-04T21:00:00.000Z in Asia/Tokyo, yours says 1, and it was 3 before. They were back within a day, and a flight breaks no streak.",
  ]);
});

test("asks only for what you give, and takes a number for a moment", async () => {
  const asked: string[] = [];

  expect(
    await attack({
      next: ({ zone, now, clock }) => {
        asked.push(zone);

        return noon(zone, { now: () => now.getTime() })
          .next(clock)
          .getTime();
      },
    }),
  ).toEqual([]);
  expect(asked.length).toBeGreaterThan(500);
});

test("the later of the two right answers to a skipped time is right too", async () => {
  // What `Temporal` calls compatible: the offset before the change.
  const at: Answerer<"at"> = ({ zone, day, clock }) => {
    const wanted = Date.parse(`${day}T${clock}:00Z`);

    const offsets = [wanted - DAY, wanted + DAY].map(
      (moment) => getWall(zone)(moment) - moment,
    );

    const fits = offsets.flatMap((offset) => {
      const moment = wanted - offset;

      if (getWall(zone)(moment) !== wanted) {
        return [];
      }

      return [moment];
    });

    return Math.min(...fits, wanted - Math.min(...offsets));
  };

  expect(await attack({ at })).toEqual([]);
});

test("notices who keeps no visit when it was the same day in another zone", async () => {
  const { streak } = createGoodCode();

  const forgetful: typeof streak = {
    ...streak,
    visit: (kept, visit) => {
      const after = streak.visit(kept, visit);

      if (kept?.count === after.count) {
        return kept;
      }

      return after;
    },
  };

  expect(await attack({ streak: forgetful })).toEqual([
    "streak, on a flight there and back: After visits at 2026-05-31T23:00:00.000Z in Asia/Tokyo, then 2026-06-01T23:00:00.000Z in Asia/Tokyo, then 2026-06-02T23:00:00.000Z in Asia/Tokyo, then 2026-06-04T06:00:00.000Z in America/Los_Angeles, then 2026-06-04T21:00:00.000Z in Asia/Tokyo, yours says 1, and it was 3 before. They were back within a day, and a flight breaks no streak.",
  ]);
});

test("a skipped time of yesterday that is still to come is right too", async () => {
  // As a job runner may do it: 23:30 of a Saturday that ends at 23:00 is half past midnight on Sunday.
  const next: Answerer<"next"> = (question) =>
    findNextLater(question, { since: -1 });

  const nextOn: Answerer<"nextOn"> = ({ on, ...question }) =>
    findNextLater(question, { since: -1, on });

  expect(await attack({ next, nextOn })).toEqual([]);

  const nuuk: Questions["next"] = {
    zone: "America/Nuuk",
    now: new Date("2026-03-29T01:10:00.000Z"),
    clock: "23:30",
  };

  expect(await ask("next", nuuk, next, {})).toBeNull();
  expect(await ask("next", nuuk, createGoodCode().next, {})).toBeNull();
});

test("the end that a clock shows, minute by minute, is right too", async () => {
  // Where the hours begin inside an hour that comes twice, it is another one than Noon's.
  const quiet: Answerer<"quiet"> = ({ zone, now, from, until }) => {
    const wall = getWall(zone);

    const isQuiet = (moment: number) => {
      const time = new Date(wall(moment)).toISOString().slice(11, 16);

      if (from <= until) {
        return time >= from && time < until;
      }

      return time >= from || time < until;
    };

    let moment = now.getTime();

    if (!isQuiet(moment)) {
      return null;
    }

    while (isQuiet(moment)) {
      moment += 60_000;
    }

    return new Date(moment);
  };

  expect(await attack({ quiet })).toEqual([]);
});

test("that end is a whole minute, also for a question between two", () => {
  // A row of the oracle on which Noon and Python differ, half a minute later.
  expect(
    findFirstEnd({
      zone: "Europe/London",
      now: new Date(1_540_687_680_000 + 30_000),
      from: "01:08",
      until: "19:00",
    }),
  ).toBe(1_540_688_400_000);
});

test("a throw, nothing at all and a broken date are answers too, and wrong", async () => {
  const [thrown] = await attack({
    today: () => {
      throw new TypeError("no such zone");
    },
  });

  expect(thrown).toMatch(/and yours throws: TypeError: no such zone$/);

  const nothing: unknown = await callUntyped(attack, {
    today: () => undefined,
  });

  expect(nothing).toContainEqual(
    expect.stringMatching(/and yours says nothing\.$/),
  );

  const [broken] = await attack({ at: () => new Date(NaN) });

  expect(broken).toMatch(/and yours says no moment at all\.$/);
});

test("code that moves the date it was given spoils no other question", async () => {
  expect(
    await attack({
      today: ({ zone, now }) => {
        const today = noon(zone).day(now);

        now.setFullYear(1999);

        return today;
      },
    }),
  ).toEqual([]);
});

test("code that changes the question is judged by the one it was asked", async () => {
  const at: Answerer<"at"> = (question) => {
    const moment = noon(question.zone).at(question.day, question.clock);

    question.zone = "UTC";

    return moment;
  };

  expect(await attack({ at })).toEqual([]);
});

test("code that moves the date of a visit spoils no other visit", async () => {
  const [found] = await attack({
    streak: {
      visit: (last: number | null, { now }) => {
        now.setFullYear(1999);

        return (last ?? 0) + 1;
      },
      count: (last) => last,
    },
  });

  expect(found).toMatch(
    /After visits at 2026-05-31T23:00:00\.000Z in Asia\/Tokyo, then 2026-06-01T01:00:00\.000Z in Asia\/Tokyo, yours says 2,/,
  );
});

test("sets the clock for code that looks at it", async () => {
  vi.useFakeTimers();

  const setNow = (now: Date) => {
    vi.setSystemTime(now);
  };

  const today: Answerer<"today"> = ({ zone }) => noon(zone).today();
  const { streak } = createGoodCode();

  expect(await attack({ today }, { setNow })).toEqual([]);
  expect(
    await attack(
      {
        streak: {
          ...streak,
          visit: (last, { zone }) =>
            streak.visit(last, { zone, now: new Date() }),
        },
      },
      { setNow },
    ),
  ).toEqual([]);
  expect((await attack({ today })).length).toBeGreaterThan(0);

  vi.useRealTimers();
});

type Life = { last: Visit; count: number; first: string; hasFlown: boolean };

/** A streak that is right, but for what `change` does to it. */
const createStreak = (
  change: (seen: Seen, kept: Life, zone: string) => number,
): Streak<Life> => ({
  visit: (kept, { zone, now }) => {
    const there = noon(zone, { now: () => now.getTime() });
    const seen = there.visit(kept?.last ?? null);

    if (kept === null) {
      return { last: seen.visit, count: 1, first: zone, hasFlown: false };
    }

    const hasFlown = kept.hasFlown || kept.last.zone !== zone;

    return {
      ...kept,
      hasFlown,
      last: seen.visit,
      count: change(seen, { ...kept, hasFlown }, zone),
    };
  },
  count: ({ count }) => count,
});

const countOn = ({ kind }: Seen, count: number) =>
  ({ first: count + 1, again: count, next: count + 1, missed: 1 })[kind];

test("notices one more for each change of the zone, as on a border", async () => {
  const streak = createStreak((seen, { last, count }, zone) => {
    if (last.zone !== zone) {
      return count + 1;
    }

    return countOn(seen, count);
  });

  expect(await attack({ streak })).toContainEqual(
    expect.stringMatching(
      /^streak, on a morning at the border of a zone: .* It is still the same day there, so the count stays\.$/,
    ),
  );
});

test("notices a streak that nothing breaks after a flight", async () => {
  const streak = createStreak((seen, { hasFlown, count }) => {
    if (seen.kind === "missed" && hasFlown) {
      return count + 1;
    }

    return countOn(seen, count);
  });

  expect(await attack({ streak })).toEqual([
    expect.stringMatching(
      /^streak, on the days after a move: .* They missed a whole day\./,
    ),
  ]);
});

test("notices who counts for ever where the first visit was", async () => {
  const streak: Streak<Life> = {
    visit: (kept, { zone, now }) => {
      const first = kept?.first ?? zone;
      const there = noon(first, { now: () => now.getTime() });
      const seen = there.visit(kept?.last ?? null);

      return {
        first,
        last: seen.visit,
        count: countOn(seen, kept?.count ?? 0),
        hasFlown: false,
      };
    },
    count: ({ count }) => count,
  };

  expect(await attack({ streak })).toEqual([
    expect.stringMatching(
      /^streak, on the days after a move: .* It is still the same day there, so the count stays\.$/,
    ),
  ]);
});

test("notices a day that goes back after a flight, and counts twice", async () => {
  const streak: Streak<{ day: Day; count: number }> = {
    visit: (kept, { zone, now }) => {
      const day = noon(zone).day(now);

      if (kept === null) {
        return { day, count: 1 };
      }

      const passed = days.between(kept.day, day);

      if (passed === 0) {
        return kept;
      }

      if (passed > 2) {
        return { day, count: 1 };
      }

      return { day, count: kept.count + 1 };
    },
    count: ({ count }) => count,
  };

  expect(await attack({ streak })).toContainEqual(
    expect.stringMatching(
      /^streak, on a flight to the west: .*, yours says 4, and it was 3 before\. By then it can be 3 at most, as there were no more days\.$/,
    ),
  );
});

test("a streak that looks at every visit again, where they are now, is right too", async () => {
  // No day is kept, only the moments. After a flight to the west it finds one day more than Noon.
  const streak: Streak<Date[]> = {
    visit: (moments, { now }) => [...(moments ?? []), now],
    count: (moments) => moments.length,
  };

  const recount: Streak<{ moments: Date[]; zone: string }> = {
    visit: async (kept, visit) => ({
      moments: await streak.visit(kept?.moments ?? null, visit),
      zone: visit.zone,
    }),
    count: ({ moments, zone }) => {
      const seen = [...new Set(moments.map(noon(zone).day))];

      return seen.reduce((count, day, index) => {
        const before = seen[index - 1];

        if (before === undefined || days.between(before, day) > 1) {
          return 1;
        }

        return count + 1;
      }, 0);
    },
  };

  const found = await attack({ streak: recount });

  // On a flight to the east a day may be missing on the new wall, and that breaks it.
  expect(found.filter((each) => !each.includes("no streak"))).toEqual([]);
});

test("both ends of quiet hours that end where the clocks skip are right", async () => {
  const question: Questions["quiet"] = {
    zone: "Europe/Berlin",
    now: new Date("2026-03-29T00:30:00Z"),
    from: "01:00",
    until: "02:30",
  };

  const isRight = (moment: string) =>
    ask("quiet", question, () => new Date(moment), {});

  // 03:00, and 03:30 as `Temporal` has it.
  expect(await isRight("2026-03-29T01:00:00Z")).toBeNull();
  expect(await isRight("2026-03-29T01:30:00Z")).toBeNull();
  expect(await isRight("2026-03-29T02:00:00Z")).not.toBeNull();
});

test("a Friday that a country left out is no Friday for everybody", async () => {
  const question: Questions["nextOn"] = {
    zone: "Pacific/Apia",
    now: new Date("2011-12-29T10:00:00Z"),
    clock: "09:00",
    on: "friday",
  };

  const isRight = (moment: string) =>
    ask("nextOn", question, () => new Date(moment), {});

  expect(await isRight("2011-12-30T10:00:00Z")).toBeNull();
  // 9:00 on the first Friday that there was, 6 January.
  expect(await isRight("2012-01-05T19:00:00Z")).toBeNull();
  expect(await isRight("2012-01-12T19:00:00Z")).not.toBeNull();
});

test("a name without anything behind it is refused", async () => {
  await expect(callUntyped(attack, { today: undefined })).rejects.toThrow(
    'There is nothing behind "today". Look at its name where it comes from.',
  );
});

test("a streak may begin with another number than one", async () => {
  const { streak } = createGoodCode();

  expect(
    await attack({
      streak: { ...streak, count: (kept) => streak.count(kept) - 1 },
    }),
  ).toEqual([]);
});

test("a streak that throws is told with its visits", async () => {
  const [found] = await attack({
    streak: {
      visit: () => {
        throw new Error("no database");
      },
      count: () => 0,
    },
  });

  expect(found).toMatch(/throws: Error: no database$/);
});

test("says where this machine is, when the answer is right there", async () => {
  vi.stubEnv("TZ", "Asia/Tokyo");

  const [found] = await attack({ today: ({ now }) => noon().day(now) });

  vi.unstubAllEnvs();
  expect(found).toMatch(
    /Every wrong answer is right in Asia\/Tokyo, where this machine is\.$/,
  );
});

test("a machine that does not know where it is finds the same", async () => {
  vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({
    calendar: "gregory",
    locale: "en-US",
    numberingSystem: "latn",
    // What an engine says that does not know where it is.
    timeZone: "Etc/Unknown",
  });

  const [found] = await attack({ today: ({ now }) => noon("UTC").day(now) });

  expect(found).toMatch(/Every wrong answer is right in UTC\.$/);
});

test("does not say where one answer is right by accident", async () => {
  let asked = 0;

  const [found] = await attack({
    today: ({ zone, now }) => {
      asked += 1;

      if (asked === 1) {
        return "1999-12-31";
      }

      if (asked < 30) {
        return noon("UTC").day(now);
      }

      return noon(zone).day(now);
    },
  });

  expect(found).toMatch(/and yours says "1999-12-31"\.$/);
});

test("nothing to ask, or something it does not know, is refused", async () => {
  await expect(attack({})).rejects.toThrow(
    "There is nothing to ask in []. Give at least one of today, at, next, nextOn, isQuiet, quiet, streak, and nothing else.",
  );

  const misspelled = { today: () => "2026-12-25", nxt: () => 0 };

  await expect(attack(misspelled)).rejects.toThrow(
    'There is nothing to ask in ["today","nxt"].',
  );
});
