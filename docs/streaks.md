---
title: Streaks
description: "Whether somebody came every day, with freezes, and with flights that break nothing."
---

# Streaks

Noon does not count, because every app counts in its own way. It says what a visit **is**:

| `kind`   | What happened                  | Mostly you                            |
| -------- | ------------------------------ | ------------------------------------- |
| `first`  | They were never here           | begin with 1                          |
| `again`  | They were here today already   | leave the number as it is             |
| `next`   | Their last visit was yesterday | add 1                                 |
| `missed` | They missed `days` days        | begin again, or use up `days` freezes |

```ts
import { noon } from "@priemskiyyy/noon";

const now = () => Date.parse("2026-12-25T10:00:00Z");
const berlin = noon("Europe/Berlin", { now });

berlin.visit(null).kind; // "first"
berlin.visit({ day: "2026-12-25", zone: "Europe/Berlin" }).kind; // "again"
berlin.visit({ day: "2026-12-24", zone: "Europe/Berlin" }).kind; // "next"

const last = { day: "2026-12-22", zone: "Europe/Berlin" } as const;

berlin.visit(last); // { kind: "missed", days: 2, visit: { day: "2026-12-25", zone: "Europe/Berlin" } }
```

**Keep `visit` every time, also after `again`.** The person may be somewhere else now. In a database that is two columns, the day and the zone.

## With freezes

```ts
// src/countStreak.ts
import { noon, type Visit } from "@priemskiyyy/noon";
import { match } from "ts-pattern";

export type Streak = { count: number; freezes: number; last: Visit | null };

export const countStreak = (
  { count, freezes, last }: Streak,
  { zone, now }: { zone: string; now: Date },
): Streak => {
  const seen = noon(zone, { now: () => now.getTime() }).visit(last);
  const next = { count: count + 1, freezes, last: seen.visit };

  return match(seen)
    .with({ kind: "first" }, () => ({ ...next, count: 1 }))
    .with({ kind: "again" }, () => ({ ...next, count }))
    .with({ kind: "next" }, () => next)
    .with({ kind: "missed" }, ({ days }) => {
      if (days > freezes) {
        return { ...next, count: 1 };
      }

      return { ...next, freezes: freezes - days };
    })
    .exhaustive();
};
```

`days` is there only for `missed`. A `match` that forgets one of the four does not compile.

[`attack`](./testing.md#a-streak) asks whether a night or a flight breaks it. It waits for a streak that breaks after a missed day, so begin without freezes there:

```ts
// src/countStreak.test.ts
import { attack } from "@priemskiyyy/noon/testing";
import { countStreak, type Streak } from "src/countStreak";
import { expect, test } from "vitest";

const nobody: Streak = { count: 0, freezes: 0, last: null };

test("no night and no flight breaks it", async () => {
  const problems = await attack({
    streak: {
      visit: (last: Streak | null, visit) => countStreak(last ?? nobody, visit),
      count: ({ count }) => count,
    },
  });

  expect(problems).toEqual([]);
});
```

## Flights

With the day alone, a flight breaks a streak. Somebody in Los Angeles comes on the evening of the 24th and again on the morning after, in Tokyo. There it is the 26th, and it looks as if they had missed Christmas:

```ts
import { noon } from "@priemskiyyy/noon";

// 07:00 on 26 December in Tokyo, 14:00 on 25 December in Los Angeles.
const now = () => Date.parse("2026-12-25T22:00:00Z");

const last = { day: "2026-12-24", zone: "America/Los_Angeles" } as const;

noon("Asia/Tokyo", { now }).visit(last).kind; // "next"
```

So a day is missed only when it was missed both where they were and where they are now. Noon counts in both places and takes the smaller number. You keep the day and not the hour, so where it could have been either, Noon counts for the person.

**A day never goes back.** Somebody comes on the 26th in Tokyo and lands in Los Angeles on the 25th. That is `again`, and they keep the later day with the new zone:

```ts
import { noon } from "@priemskiyyy/noon";

// 17:00 on 25 December in Los Angeles.
const now = () => Date.parse("2026-12-26T01:00:00Z");

const last = { day: "2026-12-26", zone: "Asia/Tokyo" } as const;

noon("America/Los_Angeles", { now }).visit(last); // { kind: "again", visit: { day: "2026-12-26", zone: "America/Los_Angeles" } }
```

Right after a flight to the east, Noon can forgive one day that was really missed. That is on purpose: nobody writes to support because a streak was too kind.

## What can go wrong

- **`last` has no zone yet.** Rows from before you kept it need one. Take the zone of the person, or that of now. It is wrong for whoever is on a flight that day, and right for everybody after.
- **The last zone is not known here.** Then it throws. `is.zone(last.zone)` says it before. That happens when a server has older rules than the phone that sent the name, see [Troubleshooting](./troubleshooting.md#a-zone-is-not-known).
- **A device whose clock was wrong.** Who came with a phone that was set to 2030 has a last day in 2030, and every visit until then is `again`. Take the time of your server where that matters: `noon(zone)` there, with the zone that the phone sends.
- **Somebody changes the zone by hand** to get a day back. Between Berlin and London, back and forth, 28 visits are enough for 40 days, and there are zones further apart. Where a streak is worth money, look at how often the zone of a person changes.
