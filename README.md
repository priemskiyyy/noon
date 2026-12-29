# Noon

**A person's day.** What day it is for them, when it is 9:00 there, whether it is quiet now and until when, and whether they missed a day. And one way to write a duration: `"5s"`.

> It agrees with Python on 73,000 questions in Node, and on 5,000 of them in Chrome, in a Cloudflare Worker, on a Samsung Galaxy A14 and on an iPhone 12 Pro. **Nobody has had it open on a real phone during a flight.** [What was checked, and what was not](docs/verification.md).

A day is not 24 hours, and yours is not theirs. Twice a year a night is an hour longer or shorter, and code that adds up milliseconds wakes somebody at 7:00. A flight to Tokyo takes a day off the calendar, and a streak of 120 days with it. Noon is the small part of dates that is about people, and nothing else.

Install it:

```sh
pnpm add @priemskiyyy/noon
```

```ts
import { days, is, ms, noon } from "@priemskiyyy/noon";

// Always 11:00 in Berlin, so that this page stays right. Without it, Noon asks the real clock.
const now = () => Date.parse("2026-12-25T10:00:00Z");

const berlin = noon("Europe/Berlin", { now });

berlin.today(); // "2026-12-25"
berlin.at("2026-12-26", "09:00"); // 2026-12-26T08:00:00.000Z
berlin.next("09:00"); // 2026-12-26T08:00:00.000Z
berlin.next("09:00", { on: "monday" }); // 2026-12-28T08:00:00.000Z
berlin.quiet({ from: "22:00", until: "08:00" }); // null
berlin.visit({ day: "2026-12-24", zone: "Europe/Berlin" }).kind; // "next"

days.add("2026-12-31", 1); // "2027-01-01"
days.between("2026-12-20", "2026-12-25"); // 5
days.weekday("2026-12-25"); // "friday"

is.zone("Berlin"); // false
ms("1.5h"); // 5400000
```

A moment is a `Date`. A day, a time and a duration are plain strings, so JSON and a text column take them as they are. `"9:00"`, `"1w"` and `"2026-13-05"` do not compile.

## The night the clocks change

**A time on a day is the first moment at which a clock on the wall there shows that time, or a later one.** That is the whole rule:

```ts
import { noon } from "@priemskiyyy/noon";

const berlin = noon("Europe/Berlin");

// The clocks skip from 02:00 to 03:00, so 02:30 is 03:00.
berlin.at("2026-03-29", "02:30"); // 2026-03-29T01:00:00.000Z

// 02:30 comes twice, and it is the first one. A daily job runs once.
berlin.at("2026-10-25", "02:30"); // 2026-10-25T00:30:00.000Z

// Samoa had no 30 December in 2011.
noon("Pacific/Apia").at("2011-12-30", "09:00"); // 2011-12-30T10:00:00.000Z
```

So a later time is never an earlier moment, in any zone.

## A streak that survives a flight

Keep the day **and** the zone of the last visit. A day is missed only when it was missed both where the person was and where they are now.

```ts
// src/countStreak.ts
import { noon, type Visit } from "@priemskiyyy/noon";
import { match } from "ts-pattern";

type Streak = { days: number; visit: Visit };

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

  // Also after "again", because the zone may be another one.
  return { days, visit: seen.visit };
};
```

`missed` says how many `days` it was, for an app with freezes. [More about visits](docs/streaks.md).

## Ask your own code

You have code for dates already. Give it to `attack`, in a test:

```ts
// src/dates.test.ts
import { attack } from "@priemskiyyy/noon/testing";
import { countStreak } from "src/countStreak";
import { expect, test } from "vitest";

test("no night and no flight breaks it", async () => {
  const problems = await attack({
    streak: { visit: countStreak, count: ({ days }) => days },
  });

  expect(problems).toEqual([]);
});
```

It asks on the nights when the clocks change, on a day that a country leaves out, and on flights. It answers in sentences. This is what code gets that takes the offset from the wrong side of the night:

```text
at, on a night when the clocks go forward: wrong 8 of 20 times. In Europe/Berlin it is "02:00" on 2026-03-29 at 2026-03-29T01:00:00.000Z, and yours says 2026-03-29T00:00:00.000Z.
```

Your code does not need Noon for that. `stress` asks the same by chance, in any zone, and finds the shortest story that breaks. [Testing](docs/testing.md) has both, somebody who waits and flies, and every night on which the clocks change. The same works [without a test](docs/command-line.md): `noon attack src/dates.ts`.

## What it does not do

**A day, a time or a duration is Noon. Showing a date is date-fns or `Intl`.** Noon formats nothing and parses no free text. It knows no months, no ranges and no languages.

It depends on nothing, and everything in it is 1.9 KB, minified and with gzip. `ms` alone is 0.4 KB. [A library can bundle it](docs/libraries.md), so that whoever installs it needs no Noon.

## Packages

| Package                                 | What it is                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [`@priemskiyyy/noon`](packages/core)    | `noon`, `days`, `is` and `ms`. `/testing` has `attack`, `stress`, `nights` and `createTraveller`  |
| [`@priemskiyyy/noon-cli`](packages/cli) | The `noon` command: `attack`, `stress`, `nights`, `at`, and `doctor` for a machine with old rules |

Coding agents find a skill in the core: [days and times](packages/core/skills/days-and-times/SKILL.md).

## Documentation

- [What Noon is](docs/index.md) and [how to start](docs/getting-started.md)
- [Days and times](docs/days-and-times.md), and the nights that are longer or shorter
- [Quiet hours](docs/quiet-hours.md)
- [Reminders](docs/reminders.md), from the plan to the job
- [Streaks](docs/streaks.md), with freezes and flights
- [Durations and checks](docs/durations-and-checks.md), for text from elsewhere
- [Testing](docs/testing.md) and [the command](docs/command-line.md)
- [Inside a library](docs/libraries.md), with nothing to install
- [Troubleshooting](docs/troubleshooting.md), also for phones
- [What was checked](docs/verification.md), and what nobody has tried yet

MIT
