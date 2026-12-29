---
name: days-and-times
description: "Use when code asks what day it is for a person, when it is 9:00 for them, whether to stay quiet, whether a day was missed, or how long a wait is, in a project with `@priemskiyyy/noon`. Also when somebody writes `toISOString().slice(0, 10)`, `getTimezoneOffset`, `setHours`, `24 * 60 * 60 * 1000` or `5000`, when a streak breaks on a flight, when a reminder comes an hour early or late, or when something keeps a time zone. Not for showing a date, and not for months, ranges or languages: that is date-fns or `Intl`."
metadata:
  purpose: "Teach that a day, a time and a duration are Noon and showing a date is not, what an app keeps, and that attack runs over date code in the tests."
  type: core
  library: "@priemskiyyy/noon"
  library_version: "0.1.0"
sources:
  - src/types/Moment.ts
  - src/types/Place.ts
  - src/types/Seen.ts
  - src/utils/noon.ts
  - src/utils/days.ts
  - src/utils/is.ts
  - src/utils/ms.ts
  - src/testing/attack.ts
  - priemskiyyy/noon:docs/days-and-times.md
  - priemskiyyy/noon:docs/streaks.md
  - priemskiyyy/noon:docs/testing.md
requires: []
---

# Days and times

**A day, a time or a duration is Noon. Showing a date is date-fns or `Intl`.**

## Rules

- **Always give the zone of the person,** `noon(person.zone)`. Without one it is the machine, and on a server that is the server. In an app `noon()` is the phone, also after a flight. There `Date` is not: `getHours()` in React Native stays in the old zone until the app is started again.
- **Never add 24 hours to get tomorrow.** Ask `next("09:00")` again, or `days.add(day, 1)`.
- **Never cut a day out of `toISOString()`.** That is the day in UTC. `noon(zone).day(moment)` is theirs.
- **Keep `{ day, zone }` of a visit,** never the day alone, and keep `seen.visit` every time, also after `again`.
- **Text from elsewhere goes through `is`** before it is used: `is.zone`, `is.day`, `is.clock`, `is.weekday`, `is.duration`. Never write `as Clock` or `as Day`.
- A duration is `"5s"`, never `5000`. Take a `Duration`, and turn it into milliseconds at the very end with `ms`.
- Moments are `Date`, and `Moment` is the type of a parameter that takes milliseconds too. Days, times and zones are plain strings, and go into columns of the type `text`. `time` and `date` change them.
- A reminder keeps the moment of `next()`, is sent when that has come, and asks again from now. `next(clock) <= now` is never true.
- `quiet` gives `null` or the moment at which it ends. Wait for that moment, and do not ask every minute.
- In a test, give `noon(zone, { now })` a clock. Never mock Noon.
- **Date code that you write or change runs through `attack`** in a test. Never write an expected moment down from what the code said.

## Which one

| The question                         | The answer                                            |
| ------------------------------------ | ----------------------------------------------------- |
| What day is it for them?             | `noon(zone).today()`                                  |
| What day was this moment for them?   | `noon(zone).day(moment)`                              |
| When is it 9:00 there on this day?   | `noon(zone).at(day, "09:00")`                         |
| When is it 9:00 there next?          | `noon(zone).next("09:00")`, and `{ on: "monday" }`    |
| Is it quiet, and until when?         | `noon(zone).quiet({ from: "22:00", until: "08:00" })` |
| Did they miss a day?                 | `noon(zone).visit(last)`                              |
| How many days between two days?      | `days.between(from, to)`                              |
| What day of the week?                | `days.weekday(day)`                                   |
| How long is that?                    | `ms("5s")`                                            |
| How do I write it for a person?      | Not Noon. `Intl` or date-fns, with `timeZone: zone`   |
| The first of the month, a week later | Not Noon. date-fns, and then `noon(zone).at(day, …)`  |

## A streak

```ts
// src/countStreak.ts
import { noon, type Visit } from "@priemskiyyy/noon";
import { match } from "ts-pattern";

export type Streak = { days: number; visit: Visit };

export const countStreak = (
  last: Streak | null,
  { zone, now }: { zone: string; now: Date },
): Streak => {
  const there = noon(zone, { now: () => now.getTime() });
  const seen = there.visit(last?.visit ?? null);
  const before = last?.days ?? 0;

  const days = match(seen)
    .with({ kind: "first" }, { kind: "missed" }, () => 1)
    .with({ kind: "again" }, () => before)
    .with({ kind: "next" }, () => before + 1)
    .exhaustive();

  return { days, visit: seen.visit };
};
```

`missed` has `days`, for an app with freezes. All four kinds have to be there, so end the `match` with `exhaustive`.

## Test it

```ts
// src/countStreak.test.ts
import { attack, createTraveller } from "@priemskiyyy/noon/testing";
import { countStreak } from "src/countStreak";
import { expect, test } from "vitest";

test("no night and no flight breaks it", async () => {
  const streak = {
    visit: countStreak,
    count: ({ days }: { days: number }) => days,
  };

  expect(await attack({ streak })).toEqual([]);
});

test("a day that is really missed does", () => {
  const ada = createTraveller({
    zone: "Europe/Berlin",
    day: "2026-12-25",
    clock: "09:00",
  });

  const visit = () => ({ zone: ada.zone(), now: new Date(ada.now()) });
  const first = countStreak(null, visit());

  ada.wait("2d");

  expect(countStreak(first, visit()).days).toBe(1);
});
```

`attack` takes `today`, `at`, `next`, `nextOn`, `isQuiet`, `quiet` and `streak`. Give it what the project has, also when that code does not use Noon.

## What it does on hard nights

- A time that the clocks skip is the first moment after it: 02:30 is 03:00.
- A time that comes twice is the first of the two.
- `next` is always later than now, never now itself.
- From a time until the same time is never quiet.
- A day never goes back. Who flies west keeps the later one.

## Common mistakes

- **`noon(person.zone)` does not compile.** The zone may be `undefined`. Decide what it is then: `person.zone ?? "UTC"`.
- **`'string' is not assignable to parameter of type '"00:00" | "00:01" | …`.** That is a `Clock`. Look at it with `is.clock` first. For a constant, give it the type `Clock`.
- **`noon()` on a server.** That is the zone of the server.
- **`"Berlin" is not a time zone`.** It is `"Europe/Berlin"`. Look with `is.zone` at what a client sends.
- **`kept` is `unknown` in `attack`.** Write the type of what is kept at `visit`, or give it a function that has one.
- **A test that says "tomorrow is 86400000 later".** It fails on two nights a year. Ask `at` or `next`.
- **`setTimeout(send, morning.getTime() - Date.now())` on a server.** It is gone after a restart, and fires at once above 24 days. Give the moment to a queue.
