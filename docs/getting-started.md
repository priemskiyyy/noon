---
title: Getting started
description: "Install Noon, ask for a place, and give it a clock of your own in tests."
---

# Getting started

Once it is published:

```sh
pnpm add @priemskiyyy/noon
```

It is ESM, for Node 22.18 or newer, browsers, React Native and Workers. TypeScript 6 and 7 are checked.

## One place

```ts
import { noon } from "@priemskiyyy/noon";

const person = { zone: "Europe/Berlin" };
const there = noon(person.zone);

console.log(there.today(), there.next("09:00"));
```

`noon` costs next to nothing, so make a place where you need it, or keep it. What it needs of `Intl` is made once for each zone. Only `noon()` without a zone asks for the zone again with each answer, which took five times as long on an Android emulator. For a long list on a phone, ask once: `noon(Intl.DateTimeFormat().resolvedOptions().timeZone)`.

**Without a zone it is this device.** On a phone that is the person, also [after a flight](./troubleshooting.md#after-a-flight-date-is-in-the-old-zone). On a server it is the server, so a person whose zone may be missing does not compile:

```ts expect-error=TS2769
import { noon } from "@priemskiyyy/noon";

const person: { zone?: string } = {};

noon(person.zone).today();
```

Decide what it is then: the last zone of theirs that you know, and `"UTC"` when there is none.

## Where the zone comes from

On the device, `Intl` knows its name. Send it along, and keep it with the person:

```ts
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

console.log(zone);
```

On the server, look at it before you use it. A header can say anything:

```ts
import { is } from "@priemskiyyy/noon";

/** `known` is what you kept for this person. UTC is hours off for most people, so it is the last resort. */
const readZone = (headers: Headers, known: string | null) => {
  const zone = headers.get("x-time-zone");

  return is.zone(zone) ? zone : (known ?? "UTC");
};

readZone(new Headers({ "x-time-zone": "Asia/Tokyo" }), null); // "Asia/Tokyo"
readZone(new Headers({ "x-time-zone": "Tokyo" }), "Asia/Seoul"); // "Asia/Seoul"
```

## A clock of your own

In a test, say what time it is. Nothing has to be mocked:

```ts
import { noon } from "@priemskiyyy/noon";

const now = () => Date.parse("2026-12-25T10:00:00Z");

noon("Pacific/Auckland", { now }).today(); // "2026-12-25"
noon("Pacific/Kiritimati", { now }).today(); // "2026-12-26"
```

[Testing](./testing.md) goes on from there.

## The types

| Type       | What it is                                                              |
| ---------- | ----------------------------------------------------------------------- |
| `Day`      | `"2026-12-25"`                                                          |
| `Clock`    | `"09:00"`, always with two digits, up to `"23:59"`                      |
| `Weekday`  | `"monday"` to `"sunday"`                                                |
| `Duration` | A number and `ms`, `s`, `m`, `h` or `d`, such as `"1.5h"`               |
| `Visit`    | `{ day, zone }`, what an app keeps of a visit                           |
| `Seen`     | What a visit is: `first`, `again`, `next` or `missed`, and what to keep |
| `Place`    | What `noon(zone)` gives                                                 |

A moment is always a `Date`. Where you give one, a number of milliseconds is fine, too.
