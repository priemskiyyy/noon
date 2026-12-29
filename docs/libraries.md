---
title: Inside a library
description: "How a library bundles Noon, so that whoever installs it needs no Noon."
---

# Inside a library

A library that wants `"5s"` and not `5000` does not need another dependency for it. It bundles Noon when it is built. That costs 0.4 KB for `ms`, no more than that with `is.duration` beside it, and 1.9 KB for everything, minified and with gzip.

Call a check as `is.duration(x)`. Then tsdown, Rolldown and Rollup take only this one. After `const { duration } = is` Rolldown takes all of them. esbuild always does, so there `ms` with `is.duration` is 1.1 KB.

## How it is set up

Noon is a `devDependency`, and nothing else:

```sh
pnpm add -D @priemskiyyy/noon
```

tsdown bundles whatever is no `dependency` and no `peerDependency`, the types too, so it works with nothing more. Three settings make it better. One fails the build when any other package gets in. One takes the license of Noon along, because MIT asks for it in every copy. The last one gives the files short names, where `unbundle: true` keeps one file for each module:

```ts
// tsdown.config.ts
export default {
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  unbundle: true,
  // Any other package that gets in would be a mistake, and fails the build.
  deps: { onlyBundle: ["@priemskiyyy/noon"] },
  // Its license has to go along with every copy.
  copy: [{ from: "node_modules/@priemskiyyy/noon/LICENSE", to: "dist/noon" }],
  outputOptions: {
    // Without this it would lie in `dist/node_modules/.pnpm/@priemskiyyy_noon@0.1.0/node_modules/…`.
    entryFileNames: ({ name }: { name: string }) =>
      `${name.replace(/^node_modules\/.*\/noon\/dist\//, "noon/")}.js`,
  },
};
```

[The whole file](https://github.com/priemskiyyy/noon/blob/main/tests/bundled/tsdown.config.ts) is in the tests. A small library is built with it, packed, and installed where there is no Noon. Then an app compiles against it and runs.

Without the last one the paths are long, and they have the version in them, so they change with each update.

**Look into your package once:** `npm pack`, and no file in it may import `@priemskiyyy/noon`, neither the code nor a `.d.ts`.

## An option that is a duration

Refuse what is wrong with your own words, so that nobody has to know that there is a Noon:

```ts
// src/createPoller.ts
import { is, ms, type Duration } from "@priemskiyyy/noon";

export type { Duration };

export const createPoller = ({ every }: { every: Duration }) => {
  if (!is.duration(every)) {
    throw new TypeError(
      `createPoller: "every" is ${JSON.stringify(every)}, and has to be a duration such as "5s".`,
    );
  }

  return { every: ms(every) };
};
```

Export `Duration` under your own name. It is a plain string, so the one of another library fits, and nobody has to import both.

## An option that is a moment

`Moment` is a `Date` or milliseconds. It is only a type, so it adds nothing to your package:

```ts
// src/createTimer.ts
import type { Moment } from "@priemskiyyy/noon";

export type { Moment };

export const createTimer = ({ at }: { at: Moment }) => {
  const time = at instanceof Date ? at.getTime() : at;

  if (!Number.isFinite(time)) {
    throw new TypeError(
      'createTimer: "at" is no moment. Give a Date, or milliseconds as from Date.now().',
    );
  }

  return { at: time };
};
```

Noon has no function for this, because one line reads both. Do not take `new Date(at).getTime()` for it: code without types may give a `null`, which that reads as 1970, and `"5"` as a day in 2001. A timer for such a moment fires at once.

## What stays yours

- **Limits.** `setTimeout` fires at once when it is longer than 24 days. `ms` gives the number and does not know what you do with it. How early or late a moment may be is yours as well.
- **What zero means.** `"0s"` is a duration.
- **Below zero.** `"-5s"` compiles, because TypeScript cannot refuse it. `is.duration` and `ms` do.
