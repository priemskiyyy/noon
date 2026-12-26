---
title: Testing
description: "Ask your own code for the nights and flights that break dates, by plan and by chance, and test what you built with Noon."
---

# Testing

`@priemskiyyy/noon/testing` is for tests, and nothing of it gets into your app.

## Your own code, attacked

You have code for dates already, and maybe it is right. `attack` asks it where such code goes wrong: on both sides of midnight from Samoa to Kiribati, on the nights when the clocks change, on a day that a country leaves out, and on flights.

```ts
// src/dates.ts
/** The day of the server, and not of the person. */
export const getToday = (now: Date) => now.toISOString().slice(0, 10);
```

```ts
// src/dates.test.ts
import { attack } from "@priemskiyyy/noon/testing";
import { getToday } from "src/dates";
import { expect, test } from "vitest";

test("finds the hours in which the day is another one", async () => {
  const [first] = await attack({ today: ({ now }) => getToday(now) });

  expect(first).toBe(
    'today, on an ordinary day: wrong 22 of 60 times. In Pacific/Pago_Pago at 2026-01-16T10:30:00.000Z it is "2026-01-15", and yours says "2026-01-16". Every wrong answer is right in UTC.',
  );
});
```

In your own test, `expect(await attack(yours)).toEqual([])`. For code that is right, it takes about half a second.

**Give it what you have, and leave out the rest.** Your code may answer at once or with a promise:

| Give      | It gets                        | It answers with                            |
| --------- | ------------------------------ | ------------------------------------------ |
| `today`   | `zone`, `now`                  | the day, as `"2026-12-25"`                 |
| `at`      | `zone`, `day`, `clock`         | the moment, as a `Date` or in milliseconds |
| `next`    | `zone`, `now`, `clock`         | the next moment                            |
| `nextOn`  | the same, and a weekday `on`   | the next moment on that weekday            |
| `isQuiet` | `zone`, `now`, `from`, `until` | `true` or `false`                          |
| `quiet`   | the same                       | the moment at which it ends, or `null`     |
| `streak`  | see [below](#a-streak)         |                                            |

### More than one answer can be right

Where the clocks skip 02:30, Noon says 03:00. `Temporal` and many job runners say 03:30. Both are sensible, so `attack` takes both. For `quiet` it takes the first end and the last one, where the hours stop in the middle, and both ways to read an end that is skipped. When a country left out a Friday, the next one may be that day or the one a week later.

It does not take the second of two 02:30, because a job that waits for it can run twice. It does not ask for quiet hours from a time until the same time: for Noon that is never, and for you it may be the whole day.

### A streak

```ts
// src/streak.ts
type Streak = { day: string; count: number };

const DAY = 86_400_000;

/** The day alone, as most apps keep it. */
export const advance = (
  last: Streak | null,
  { zone, now }: { zone: string; now: Date },
): Streak => {
  const day = now.toLocaleDateString("sv-SE", { timeZone: zone });

  if (last === null) {
    return { day, count: 1 };
  }

  const passed = (Date.parse(day) - Date.parse(last.day)) / DAY;

  if (passed === 0) {
    return last;
  }

  return { day, count: passed === 1 ? last.count + 1 : 1 };
};
```

```ts
// src/streak.test.ts
import { attack } from "@priemskiyyy/noon/testing";
import { advance } from "src/streak";
import { expect, test } from "vitest";

test("a flight breaks it, because it keeps no zone", async () => {
  const problems = await attack({
    streak: { visit: advance, count: ({ count }) => count },
  });

  expect(problems).toHaveLength(3);
  expect(problems[0]).toContain("on a flight to the east");
  expect(problems[0]).toContain("a flight breaks no streak");
});
```

`visit` gets what it gave back the last time, and `null` at first. `count` says how many days that is. In one zone every visit has one right answer, also after a move, and so has a second visit on the same day. On the way, a streak may stay or grow by one, but whoever is back within a day must not lose it. It never has more days than there were. Whether a longer trip missed a day is up to you, and nobody asks.

**With freezes, begin with none**, because `attack` waits for a streak that breaks. [Streaks](./streaks.md#with-freezes) shows it.
`attack` counts a day that a country left out as a missed one. Nobody could come, and nearly every app calls it missed, Noon too.

### Code that looks at the clock itself

If your code takes no `now`, set the clock before each question:

```ts
// src/clock.test.ts
import { attack } from "@priemskiyyy/noon/testing";
import { afterEach, expect, test, vi } from "vitest";

const getToday = (zone: string) =>
  new Date().toLocaleDateString("sv-SE", { timeZone: zone });

afterEach(() => {
  vi.useRealTimers();
});

test("the right day, with the clock of the machine", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });

  const problems = await attack(
    { today: ({ zone }) => getToday(zone) },
    { setNow: (now) => vi.setSystemTime(now) },
  );

  expect(problems).toEqual([]);
});
```

## By chance

`attack` knows what usually breaks. `stress` does not, and asks 1,000 times for each thing: any zone that the engine has, any year from 2015 to 2035, and two of three times around a night when the clocks change there. For a streak it makes up whole lives, with visits and flights.

```ts
// src/stress.test.ts
import { stress } from "@priemskiyyy/noon/testing";
import { expect, test } from "vitest";

/** An hour is an hour, except for one night. */
const getNext = (now: Date, clock: string) => {
  const next = new Date(`${now.toISOString().slice(0, 10)}T${clock}:00Z`);

  return next > now ? next : new Date(next.getTime() + 86_400_000);
};

test("finds a zone where it is wrong, and says how to ask again", async () => {
  const [problem] = await stress(
    { next: ({ now, clock }) => getNext(now, clock) },
    { runs: 200, seed: 7 },
  );

  expect(problem).toMatch(/^next: wrong \d+ of 200 times\./);
  expect(problem).toMatch(/\(seed 7\)$/);
});
```

What it finds, it makes simpler for as long as it goes wrong: a zone that people know, a rounder time, and for a streak fewer visits. **The same seed asks the same again**, on an engine with the same rules. Run many with another seed every night, and few with a fixed one in every pull request.

## The nights

Every change of the clocks in a zone and a year, for a test of your own:

```ts
import { nights } from "@priemskiyyy/noon/testing";

nights("Europe/Berlin", 2026).map(({ kind }) => kind); // ["skipped", "repeated"]
nights("Asia/Tokyo", 2026); // []
nights("Africa/Cairo", 2026)[0]?.from; // { day: "2026-04-24", clock: "00:00" }
nights("Africa/Cairo", 2026)[0]?.until; // { day: "2026-04-24", clock: "01:00" }
```

`moment` is when it happens. From `from` until `until` the walls show nothing when it is `skipped`, and everything twice when it is `repeated`.

## Somebody who waits and flies

What you built **with** Noon needs no mock, because it takes a `now` of yours. `createTraveller` has one that moves only when you say so, and a place:

```ts
import { createTraveller } from "@priemskiyyy/noon/testing";

const ada = createTraveller({
  zone: "Europe/Berlin",
  day: "2026-12-25",
  clock: "22:00",
});

const { visit } = ada.here().visit(null);

ada.wait("30m");
ada.here().quiet({ from: "22:00", until: "08:00" }); // 2026-12-26T07:00:00.000Z

ada.waitUntil("09:00");
ada.here().visit(visit).kind; // "next"

ada.fly("America/New_York", "9h");
ada.zone(); // "America/New_York"
ada.here().today(); // "2026-12-26"
```

`ada.now` fits wherever your code takes a clock. Time never goes back, and a zone or a duration that is none is refused.

## Two machines, two answers

The rules of the time zones come with the engine, and a country can change them. Your laptop may know what the CI does not. `attack` and `stress` ask Noon what is right, and Noon asks the same engine as your code, so an old rule makes both wrong in the same way, and nobody notices.

An answer that you wrote down yourself is another matter. Take a date in the past, or one in a zone that has kept its rules for long. `noon doctor` [says what a machine does not know](./command-line.md#a-machine-with-old-rules).
