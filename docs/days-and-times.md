---
title: Days and times
description: "What day it is somewhere, when it is a time there, and what happens on the nights when the clocks change."
---

# Days and times

A moment is the same everywhere. The day and the time are not, so they always need a place.

```ts
import { noon } from "@priemskiyyy/noon";

const now = () => Date.parse("2026-12-25T10:00:00Z");
const berlin = noon("Europe/Berlin", { now });

berlin.today(); // "2026-12-25"

// The day of another moment there.
berlin.day(new Date("2026-12-31T23:30:00Z")); // "2027-01-01"

// When it is this time on this day.
berlin.at("2026-12-26", "09:00"); // 2026-12-26T08:00:00.000Z
```

`day` takes a `Date` or the milliseconds of `Date.now()`. The type for either is `Moment`, and a function of your own can take one, too.

A day begins at `berlin.at("2026-12-26", "00:00")`, and ends when the next one begins. So today is over at `berlin.at(days.add(berlin.today(), 1), "00:00")`.

## The next time

```ts
import { noon } from "@priemskiyyy/noon";

// A Friday, 11:00 in Berlin.
const now = () => Date.parse("2026-12-25T10:00:00Z");
const berlin = noon("Europe/Berlin", { now });

berlin.next("12:00"); // 2026-12-25T11:00:00.000Z
berlin.next("09:00"); // 2026-12-26T08:00:00.000Z
berlin.next("09:00", { on: "friday" }); // 2027-01-01T08:00:00.000Z
berlin.next("09:00", { on: ["monday", "thursday"] }); // 2026-12-28T08:00:00.000Z

// Never now itself.
berlin.next("11:00"); // 2026-12-26T10:00:00.000Z
```

A job that runs at 9:00 and asks for the next 9:00 gets tomorrow, so it does not run twice.

Where 02:30 comes twice in a night, `next` gives the first one, and whoever asks between the two gets the next day, so that nothing is done twice.

**For a job that repeats, ask again each time.** Never add 24 hours to the last run: twice a year that is an hour off.

## The nights when the clocks change

**A time on a day is the first moment at which a clock on the wall there shows that time, or a later one.** Everything below follows from that sentence.

```ts
import { noon } from "@priemskiyyy/noon";

const berlin = noon("Europe/Berlin");

// Skipped: from 02:00 the clocks go to 03:00.
berlin.at("2026-03-29", "01:59"); // 2026-03-29T00:59:00.000Z
berlin.at("2026-03-29", "02:30"); // 2026-03-29T01:00:00.000Z
berlin.at("2026-03-29", "03:00"); // 2026-03-29T01:00:00.000Z

// Twice: from 03:00 the clocks go back to 02:00. It is the first of the two.
berlin.at("2026-10-25", "02:30"); // 2026-10-25T00:30:00.000Z

// In Cairo they skip midnight, so the day begins at 01:00.
noon("Africa/Cairo").at("2026-04-24", "00:00"); // 2026-04-23T22:00:00.000Z

// Samoa left out a whole day, so all of it is the moment at which the next one begins.
noon("Pacific/Apia").at("2011-12-30", "09:00"); // 2011-12-30T10:00:00.000Z
noon("Pacific/Apia").at("2011-12-31", "00:00"); // 2011-12-30T10:00:00.000Z
```

Others do it differently. `Temporal` moves 02:30 to 03:30, and so do many job runners. Then 02:30 comes after 03:00, and what was in order is not any more. With Noon a later time is never an earlier moment.

[`nights`](./testing.md#the-nights) lists these nights for a zone and a year.

## Days on a calendar

They need no place, and no clock changes them:

```ts
import { days } from "@priemskiyyy/noon";

days.add("2026-12-31", 1); // "2027-01-01"
days.add("2028-03-01", -1); // "2028-02-29"
days.between("2026-12-20", "2026-12-25"); // 5
days.weekday("2026-12-25"); // "friday"
```

Two days compare like any text: `day < "2027-01-01"`. For the days between two moments, ask for the day of each one first.

A `Day` has the years 1000 to 9999. TypeScript knows the months and the days up to 31. That 30 February does not exist is found when it runs:

```ts
import { days } from "@priemskiyyy/noon";

days.weekday("2026-02-30"); // RangeError: "2026-02-30" is not a day. Write it like "2026-12-25".
```

## Showing it

Noon shows nothing. Give the `Date` to `Intl` or date-fns, **with the zone**:

```ts
import { noon } from "@priemskiyyy/noon";

const show = (moment: Date, zone: string) =>
  moment.toLocaleTimeString("en-GB", { timeZone: zone, timeStyle: "short" });

show(noon("Asia/Tokyo").at("2026-12-26", "09:00"), "Asia/Tokyo"); // "09:00"
```
