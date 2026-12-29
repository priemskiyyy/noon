---
title: Troubleshooting
description: "A zone that is not known, a day that is an hour off, a phone, a server, and what the messages mean."
---

# Troubleshooting

## A zone is not known

```text
RangeError: "America/Ciudad_Juarez" is not a time zone. Write it like "Europe/Berlin".
```

The engine knows the zones, and an older one does not know a new zone. Ciudad Juárez has clocks of its own since 2022. This happens when a phone sends a name to a server that is older than the phone, or to an older phone of the same person.

- **Another name for the same place is no problem.** Kyiv, Nuuk, Yangon and Kanton had other names before. Where an engine knows only the old one, Noon takes that.
- Look before you use it, with `is.zone(name)`. Without it, take the last zone of this person that was known. UTC is hours off for most people.
- Keep the name that you got, because the next version may know it.
- `noon doctor` [says what a machine does not know](./command-line.md#a-machine-with-old-rules).

`"Berlin"`, `"CET+1"` and an empty text are never one.

## An hour off, in one country

The rules of the time zones come with the engine, and not with Noon. A country that changed its clocks this year is wrong on every phone and server that was not updated. Noon cannot know it. A new Node, browser or system does.

In Node, `process.versions.tz` is the version. On Android the rules come with updates of the system, and on iOS with iOS.

## A day off, on the server

`noon()` without a zone is the machine that it runs on. On a server that is mostly UTC. Give it the zone of the person. When that may be `undefined`, it does not compile, so look for an `as` or an `any` on the way.

## `"Etc/Unknown" is not a time zone`

Or `undefined is not a time zone`, from `noon()` without one. The machine does not know where it is. That happens in small containers without `/etc/localtime`, and with a `TZ` that has a mistake, such as `TZ=CET+1`. Set `TZ=UTC`.

Only `noon().visit()` refuses it, because it keeps the name of the zone. `noon().today()` and the others need no name.

## On a phone

React Native has two engines, and `Intl` in them is not the same everywhere.

- **Without a zone, Noon asks `Intl` where the phone is, each time.** Where `Intl` is missing, or does not know, it asks `Date`. Only `visit` needs `Intl`, for the names of the zones and the days there.
- **With a zone it needs `Intl.DateTimeFormat` with `formatToParts`.** Hermes has that on Android, where it was run on Android 11, 14 and 15, and on iOS, where it was run on 18.3. [What was checked](./verification.md#phones).
- **Keep names of zones as they are.** `"europe/berlin"` in small letters is known in most places, and maybe not in all.

### After a flight, `Date` is in the old zone

React Native keeps the offset that the app was started with, and `Intl` knows the new zone at once. So `new Date().getHours()` is wrong in an app that was only in the background, until somebody closes the app and opens it again. We saw it with React Native 0.88 on Android 14, and nobody has looked at iOS.

`noon()` is right there, because it asks `Intl` for each answer. Two things are still yours:

- **A `Date` that you kept is a moment.** A reminder for 9:00 in Berlin rings at 3:00 in New York. Plan it again when the app comes back to the front.
- **Whatever shows a `Date` without a zone** shows the old hour. Give it the zone: `timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone`.

[The Expo app of this repository](https://github.com/priemskiyyy/noon/tree/main/examples/expo) asks 5,000 questions on a phone and shows what came out. A line that begins with `NO` is something that we would like to know.

## `next` gives tomorrow, and it is 9:00 now

That is on purpose. `next` is always later than now. A job that starts at 9:00 and asks for the next 9:00 would run for ever otherwise.

So `next("09:00") <= now` is never true. Keep the moment, and [compare that](./reminders.md#the-job).

## A streak is one day too kind, or stays for ever

Both are explained under [Streaks](./streaks.md#what-can-go-wrong).

## TypeScript refuses a text that is right

```text
error TS2345: Argument of type 'string' is not assignable to parameter of type '"00:00" | "00:01" | "00:02" | "00:03" | … 1435 more …'
```

That is a `Clock`. The compiler shows all of its texts instead of its name. A `string` is not one, also when it holds `"09:00"`. For a constant, give it the type: `const morning: Clock = "09:00"`, and `const on: Weekday[] = ["monday", "friday"]`. For text from elsewhere, [`is` looks at it](./durations-and-checks.md#text-from-elsewhere).

## A moment in January 1970

`day` and `now` count in milliseconds, and somebody gave seconds. A JWT and Stripe do. Multiply by 1,000.
