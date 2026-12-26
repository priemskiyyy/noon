---
title: Durations and checks
description: "One way to write a duration, what is refused, and how to look at text from elsewhere."
---

# Durations and checks

## Durations

`5000` does not say what it is. `"5s"` does:

```ts
import { ms } from "@priemskiyyy/noon";

ms("250ms"); // 250
ms("5s"); // 5000
ms("1.5h"); // 5400000
ms("7d"); // 604800000
```

A number, and `ms`, `s`, `m`, `h` or `d`. There are no weeks and no months, because nobody agrees how long a month is. `"1d"` is always 24 hours. For the same time tomorrow, ask [a place](./days-and-times.md#the-next-time).

What is only a number does not compile:

```ts expect-error=TS2345
import { ms } from "@priemskiyyy/noon";

ms("5");
```

The answer is in whole milliseconds, for `setTimeout`, for a cache or for `Date.now() + ms("15m")`. `setTimeout` cannot wait longer than 24 days. With more it fires at once. Less than half a millisecond is 0.

## An option of your own

Take a `Duration`, and whoever uses your function hears from the compiler what fits:

```ts
import { ms, type Duration } from "@priemskiyyy/noon";

const createCache = ({ keepFor = "10m" }: { keepFor?: Duration } = {}) => ({
  keepFor: ms(keepFor),
});

createCache({ keepFor: "1h" }); // { keepFor: 3600000 }
```

The type is a plain string. So the `Duration` of one library fits into another one that has its own.

## Text from elsewhere

What comes from a form, a header, a database or a URL is only text. `is` looks at it, and TypeScript knows it afterwards:

```ts
import { is, noon } from "@priemskiyyy/noon";

const remind = (zone: string, clock: string) => {
  if (!is.zone(zone) || !is.clock(clock)) {
    return null;
  }

  return noon(zone, { now: () => 0 }).next(clock);
};

remind("Europe/Berlin", "09:00"); // 1970-01-01T08:00:00.000Z
remind("Europe/Berlin", "9 am"); // null
```

| Check         | True for                                                | False for                                      |
| ------------- | ------------------------------------------------------- | ---------------------------------------------- |
| `is.day`      | `"2026-12-25"`                                          | `"2026-02-30"`, `"25.12.2026"`, a `Date`       |
| `is.clock`    | `"09:00"`, `"23:59"`                                    | `"9:00"`, `"24:00"`, `"09:00:00"`              |
| `is.weekday`  | `"monday"`                                              | `"mon"`, `"Monday"`                            |
| `is.duration` | `"5s"`, `"1.5h"`, `"0ms"`                               | `"5"`, `"1w"`, `"-5s"`, `5000`                 |
| `is.zone`     | `"Europe/Berlin"`, `"UTC"`, and all that the engine has | `"Berlin"`, `""`, and one that is too new here |

They take anything and never throw, so they fit into a schema. With Zod, `z.string().refine(is.clock)` gives a `Clock`, and `z.array(z.string().refine(is.weekday))` a `Weekday[]`.

An engine may know more names than those of cities, such as `"+02:00"`. That is a zone, too, and one whose clocks never change. For a person, take the name of a city.

## In a database

| What                               | Column              | Why                                                              |
| ---------------------------------- | ------------------- | ---------------------------------------------------------------- |
| `Day`, `Clock`, `Duration`, a zone | `text`              | It comes back as it went in                                      |
| A moment                           | `timestamptz`       | It is the same everywhere                                        |
| `Visit`                            | two columns of text | The day alone is not enough, see [Streaks](./streaks.md#flights) |

A column of the type `time` gives `"09:00:00"` back, which is no `Clock`. One of the type `date` becomes a `Date` in many drivers, at midnight of the server, and that is the day before when somebody cuts the text of it. So keep them as text, or ask the driver for text.

SQL can compare days and times as text, because they have two digits everywhere.

## What is refused

Text that is wrong when it runs throws a `RangeError`, with a right one next to it:

```ts
import { days, ms, noon, type Clock, type Duration } from "@priemskiyyy/noon";

const clock: string = "9:00";
const wait: string = "5";

noon("UTC").next(clock as Clock); // RangeError: "9:00" is not a time. Write it like "09:00".
noon("Berlin").today(); // RangeError: "Berlin" is not a time zone. Write it like "Europe/Berlin".
ms(wait as Duration); // RangeError: "5" is not a duration. Write it like "5s".
days.add("2026-12-25", 1.5); // RangeError: 1.5 is not a number of days. Write it like 7.
```

An invalid `Date`, such as `new Date("yesterday")`, is refused too, and so is a list of weekdays that is empty or missing. Nothing is guessed, and nothing goes on with `NaN`.
