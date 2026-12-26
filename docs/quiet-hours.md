---
title: Quiet hours
description: "Whether it is quiet for a person now, and the moment at which it ends."
---

# Quiet hours

Nobody asks only whether it is quiet. They want to know when to try again. So `quiet` gives `null`, or the moment at which it ends:

```ts
// src/sendQuietly.ts
import { noon, type Clock } from "@priemskiyyy/noon";

type Person = { zone: string; quiet: { from: Clock; until: Clock } };

type Queue = {
  send: (text: string) => void;
  sendAt: (moment: Date, text: string) => void;
};

export const sendQuietly = (person: Person, text: string, queue: Queue) => {
  const morning = noon(person.zone).quiet(person.quiet);

  if (morning === null) {
    queue.send(text);

    return;
  }

  queue.sendAt(morning, text);
};
```

The hours may go over midnight, and mostly they do:

```ts
import { noon } from "@priemskiyyy/noon";

const berlin = (time: string) =>
  noon("Europe/Berlin", { now: () => Date.parse(time) });

const night = { from: "22:00", until: "08:00" } as const;

// 23:00, and it ends tomorrow.
berlin("2026-12-25T22:00:00Z").quiet(night); // 2026-12-26T07:00:00.000Z

// 02:00, and it ends today.
berlin("2026-12-26T01:00:00Z").quiet(night); // 2026-12-26T07:00:00.000Z

// 08:00, and it is over.
berlin("2026-12-26T07:00:00Z").quiet(night); // null
```

- At `from` it is quiet already, and at `until` it is not any more.
- **From a time until the same time is never quiet.** It does not mean the whole day.
- The end is always later than now, and it is not quiet then. So whoever waits for it can send.

## Hours that somebody typed

A form gives text, and text is no `Clock` until somebody looked:

```ts
import { is, type Clock } from "@priemskiyyy/noon";

const readHours = (from: string, until: string) => {
  if (!is.clock(from) || !is.clock(until)) {
    return null;
  }

  return { from, until } satisfies { from: Clock; until: Clock };
};

readHours("22:00", "8:00"); // null
readHours("22:00", "08:00"); // { from: "22:00", until: "08:00" }
```

## When the clocks change

The night of 29 March 2026 is an hour shorter in Berlin, and `quiet` knows it:

```ts
import { ms, noon } from "@priemskiyyy/noon";

const measure = (evening: string) => {
  const start = Date.parse(evening);
  const berlin = noon("Europe/Berlin", { now: () => start });
  const morning = berlin.quiet({ from: "22:00", until: "08:00" });

  return ((morning?.getTime() ?? start) - start) / ms("1h");
};

measure("2026-03-27T21:00:00Z"); // 10
measure("2026-03-28T21:00:00Z"); // 9
measure("2026-10-24T20:00:00Z"); // 11
```

**Two things are left,** on the one night a year when an hour comes twice:

- Hours that **end** in that hour, such as quiet until 02:30, end at the first 02:30. At the second 02:00 it is quiet again, for half an hour.
- Hours that **begin** in that hour, such as quiet from 02:30, stop at the second 02:00 and begin again at the second 02:30. Whoever asks in between gets the end in the morning, and does not hear of the half hour without quiet. Nobody is disturbed, and somebody waits longer than they had to.
