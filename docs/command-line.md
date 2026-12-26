---
title: The command
description: "noon attack, stress, nights, at and doctor: without a test, and for a machine whose rules are old."
---

# The command

```sh
pnpm add -D @priemskiyyy/noon @priemskiyyy/noon-cli
```

It is a package of its own, so that an app does not install it.

```text
noon attack <file>              asks your code for the nights and the flights that break dates
noon stress <file>              the same by chance, in any zone and at any time
noon nights <zone> <year>       when the clocks change there, and what they skip or repeat
noon at <zone> <day> <time>     when it is this time there, on this day
noon doctor                     whether this machine knows the time zones as they are today
```

It exits with 0 when no problem was found, with 1 when there was one, and with 2 when it could not do it, or when something in your code failed and nobody waited for it. `--json` gives the answer for a program. What your own code prints goes to the error output, so it is never in the way.

## Your own code

`<file>` is a module with your code, as its default export or as `yours`:

```ts
// src/yours.ts
import type { Yours } from "@priemskiyyy/noon/testing";

export const yours: Yours = {
  today: ({ zone, now }) => now.toLocaleDateString("sv-SE", { timeZone: zone }),
  at: ({ day, clock }) => new Date(`${day}T${clock}:00Z`),
};
```

```text
$ noon attack src/yours.ts
Asked for today, at, where such code goes wrong.

4 problems:

  at, on an ordinary day: wrong 60 of 60 times. In Pacific/Pago_Pago it is "00:00" on 2026-01-15 at 2026-01-15T11:00:00.000Z, and yours says 2026-01-15T00:00:00.000Z. Every wrong answer is right in UTC.
  at, on a night when the clocks go forward: wrong 20 of 20 times. In Europe/Berlin it is "02:00" on 2026-03-29 at 2026-03-29T01:00:00.000Z, and yours says 2026-03-29T02:00:00.000Z. Every wrong answer is right in UTC.
  ...
```

A `streak` keeps something between two visits, so it needs `Yours<Streak>` with the type of that. [Testing](./testing.md#your-own-code-attacked) says what it asks and what it takes for right. Node reads TypeScript by itself, and the command helps it with imports without an ending and with `src/`. It does not read JSX, an `enum` or an alias of your own: write a file that imports only what it needs, or use a test.

## By chance

```sh
noon stress src/yours.ts --runs 20000 --seed 7
```

1,000 questions for each thing and the seed 1, if you say nothing. For a run every night, take a new seed each time. Each problem ends with its seed, and that one finds it again:

```sh
noon stress src/yours.ts --runs 100000 --seed "$(date +%Y%m%d)"
```

## When the clocks change

```text
$ noon nights Africa/Cairo 2026
2026-04-23T22:00:00.000Z  2026-04-24 from 00:00 until 01:00 is skipped
2026-10-29T21:00:00.000Z  2026-10-29 from 23:00 until 2026-10-30 00:00 comes twice

$ noon at Europe/Berlin 2026-03-29 02:30
2026-03-29T01:00:00.000Z
The clocks skip this time, so it is the first moment after it.
```

## A machine with old rules

A country can change its clocks with a few weeks' notice. Node, a browser and a phone bring the rules with them, and whoever does not update them is an hour off there:

```text
$ noon doctor
Node 22.24.0 with the rules of 2026e, in Europe/Berlin.

1 problem:

  It does not know 2026f. In America/Havana it is 02:00 on 2026-11-01 at 2026-11-01T06:00:00.000Z, and here at 2026-11-01T07:00:00.000Z.
```

It does not only read a number. For each version since 2020 it asks for one change of the clocks that came with it, unless a later version took that back. So it also notices a machine that says one version and has another one. **It knows the versions up to its own release.** Run it on your server and in the CI, and put a new Node there when it complains.

It says too when a machine cannot name its own zone. `noon().visit()` needs that name, and `TZ=UTC` gives it one.
