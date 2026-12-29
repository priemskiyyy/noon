---
title: What Noon is
description: "A person's day: what day it is there, when it is 9:00, whether it is quiet, and whether a day was missed."
---

# What Noon is

**A person's day.** What day it is for them, when it is 9:00 there, whether it is quiet now and until when, and whether they missed a day. And one way to write a duration: `"5s"`.

> Seen on a real Android phone and a real iPhone, and on neither during a flight. [What was checked](./verification.md).

```ts
import { ms, noon } from "@priemskiyyy/noon";

// Always 23:30 in Berlin, so that this page stays right.
const now = () => Date.parse("2026-12-25T22:30:00Z");

const berlin = noon("Europe/Berlin", { now });
const tokyo = noon("Asia/Tokyo", { now });

berlin.today(); // "2026-12-25"
tokyo.today(); // "2026-12-26"
berlin.next("09:00"); // 2026-12-26T08:00:00.000Z
ms("5s"); // 5000
```

Without `now` it asks the real clock.

## When you need it

| You want to know                           | Ask                                                              |
| ------------------------------------------ | ---------------------------------------------------------------- |
| What day it is for them                    | [`noon(zone).today()`](./days-and-times.md)                      |
| When to send at 9:00, daily or on a Monday | [`noon(zone).next("09:00")`](./reminders.md)                     |
| Whether somebody sleeps, and until when    | [`noon(zone).quiet(hours)`](./quiet-hours.md)                    |
| Whether they came every day                | [`noon(zone).visit(last)`](./streaks.md)                         |
| How long `"5s"` is                         | [`ms("5s")`](./durations-and-checks.md)                          |
| Whether a text from elsewhere is a zone    | [`is.zone(text)`](./durations-and-checks.md#text-from-elsewhere) |
| Whether your own code gets this right      | [`attack(yours)`](./testing.md)                                  |

## When you do not

**A day, a time or a duration is Noon. Showing a date is date-fns or `Intl`.** Noon formats nothing, parses no free text, and knows no months, no ranges and no languages. "The first of the month" is not in it either.

## What it promises

1. A time on a day is the first moment at which a clock on the wall there shows that time, or a later one.
2. Of two times, the later one is never the earlier moment.
3. `next` is always after now, never now itself.
4. `quiet` is `null` exactly when it is not quiet. Otherwise it gives a later moment, and it is not quiet then.
5. A day is missed only when it was missed both where the person was and where they are now.
6. A day never goes back. Who flies west keeps the later day.
7. Wrong text is refused with a right one as an example. Nothing is guessed.
8. It depends on nothing, and needs no `window` and no `process`.

Python says what is right in the tests, minute by minute, and never looks at Noon. [How that is done](./verification.md).
