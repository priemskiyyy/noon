# @priemskiyyy/noon

**A person's day.** What day it is for them, when it is 9:00 there, whether it is quiet now and until when, and whether they missed a day. And one way to write a duration: `"5s"`. It depends on nothing, and everything in it is 1.9 KB.

> Seen on a real Android phone and a real iPhone, and on neither during a flight. [What was checked](https://github.com/priemskiyyy/noon/blob/main/docs/verification.md).

```ts
import { days, is, ms, noon } from "@priemskiyyy/noon";

// Always 11:00 in Berlin, so that this page stays right. Without it, Noon asks the real clock.
const now = () => Date.parse("2026-12-25T10:00:00Z");

const berlin = noon("Europe/Berlin", { now });

berlin.today(); // "2026-12-25"
berlin.at("2026-12-26", "09:00"); // 2026-12-26T08:00:00.000Z
berlin.next("09:00", { on: "monday" }); // 2026-12-28T08:00:00.000Z
berlin.quiet({ from: "22:00", until: "08:00" }); // null
berlin.visit({ day: "2026-12-24", zone: "Europe/Berlin" }).kind; // "next"

days.add("2026-12-31", 1); // "2027-01-01"
is.zone("Berlin"); // false
ms("1.5h"); // 5400000
```

A moment is a `Date`. Days, times and durations are plain strings. `"9:00"` and `"5"` do not compile, and what the compiler cannot see, such as `"2026-02-30"`, is refused when it runs.

- **A time on a day is the first moment at which a clock on the wall there shows that time, or a later one.** Where the clocks skip 02:30, it is 03:00.
- **A day is missed only when it was missed both where the person was and where they are now.** A flight breaks no streak.
- **Python is the judge.** Noon says the same about every change of the clocks from 1970 to 2037, in every zone.

## Ask your own code

```ts
import { attack } from "@priemskiyyy/noon/testing";

const problems = await attack({
  today: ({ now }) => now.toISOString().slice(0, 10),
});

problems.length; // 4
```

It asks on the nights when the clocks change and on flights, and answers in sentences. Your code does not need Noon for that.

A day, a time or a duration is Noon. Showing a date is date-fns or `Intl`.

[Documentation](https://github.com/priemskiyyy/noon#documentation)
