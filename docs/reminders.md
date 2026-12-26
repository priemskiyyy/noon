---
title: Reminders
description: "A reminder at 9:00 on Mondays, from the first plan to the job that sends it, with quiet hours and flights."
---

# Reminders

Somebody wants to be reminded at 9:00 on Mondays and Fridays, where they are, and never at night. Four things have to be right: when it is, what happens in quiet hours, who sends it, and when the plan is out of date.

## The plan

```ts
// src/planReminder.ts
import { noon, type Clock, type Weekday } from "@priemskiyyy/noon";

export type Reminder = {
  zone: string;
  clock: Clock;
  on: Weekday[];
  quiet: { from: Clock; until: Clock };
};

/** The first time after this moment. Where it is quiet then, it is the end of the quiet. */
export const planReminder = (
  { zone, clock, on, quiet }: Reminder,
  after: Date,
): Date => {
  const due = noon(zone, { now: () => after.getTime() }).next(clock, { on });

  return noon(zone, { now: () => due.getTime() }).quiet(quiet) ?? due;
};
```

```ts
import { planReminder, type Reminder } from "src/planReminder";

const ada: Reminder = {
  zone: "Europe/Berlin",
  clock: "09:00",
  on: ["monday", "friday"],
  quiet: { from: "22:00", until: "08:00" },
};

// It is Friday, 11:00.
const now = new Date("2026-12-25T10:00:00Z");

planReminder(ada, now); // 2026-12-28T08:00:00.000Z

// Early on Monday, it waits until 8:00.
planReminder({ ...ada, clock: "06:30" }, now); // 2026-12-28T07:00:00.000Z
```

## The job

Keep the moment with the reminder, as `dueAt`, and look every minute for those that are due:

```ts
// src/sendReminders.ts
import { planReminder, type Reminder } from "src/planReminder";

type Row = Reminder & { id: string };

type Store = {
  /** `where due_at <= now` */
  listDue: (now: Date) => Promise<Row[]>;
  keep: (id: string, dueAt: Date) => Promise<void>;
};

export const sendReminders = async (
  { listDue, keep }: Store,
  send: (row: Row) => Promise<void>,
  now: Date,
) => {
  for (const row of await listDue(now)) {
    await keep(row.id, planReminder(row, now));
    await send(row);
  }
};
```

- **Plan from `now`, and not from `dueAt`.** After three days without a server, they get one reminder and not three.
- **Plan first, then send.** When it breaks in between, one reminder is missing. The other way round it comes every minute. A real queue does better than both.
- **Do not ask `next("09:00") <= now`.** `next` is always later than now, so that is never true.

## When the plan is out of date

`dueAt` is right for the zone in which it was made. 9:00 in Berlin is 17:00 in Tokyo. So plan again, from now:

- when they change the time, the weekdays or the quiet hours,
- **when their zone changes**, which the app tells you at the next visit,
- after an update of the rules of the time zones, for everybody whose moment is another one now. That is rare, and [`noon doctor`](./command-line.md#a-machine-with-old-rules) says when a server is behind.
