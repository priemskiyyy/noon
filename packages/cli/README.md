# @priemskiyyy/noon-cli

The `noon` command. It asks your own code for the nights and the flights that break dates, shows when the clocks change somewhere, and says whether a machine knows the time zones as they are today.

> Not published yet.

```sh
pnpm add -D @priemskiyyy/noon @priemskiyyy/noon-cli
```

```ts
// src/yours.ts
import type { Yours } from "@priemskiyyy/noon/testing";

export const yours: Yours = {
  today: ({ now }) => now.toISOString().slice(0, 10),
};
```

```text
$ noon attack src/yours.ts
Asked for today, where such code goes wrong.

4 problems:

  today, on an ordinary day: wrong 22 of 60 times. In Pacific/Pago_Pago at 2026-01-16T10:30:00.000Z it is "2026-01-15", and yours says "2026-01-16". Every wrong answer is right in UTC.
  ...
```

| Command                       | What it does                                                |
| ----------------------------- | ----------------------------------------------------------- |
| `noon attack <file>`          | Asks your code where such code goes wrong                   |
| `noon stress <file>`          | The same by chance, in any zone. `--runs 20000 --seed 7`    |
| `noon nights <zone> <year>`   | When the clocks change there, and what they skip or repeat  |
| `noon at <zone> <day> <time>` | When it is this time there                                  |
| `noon doctor`                 | Whether this machine knows the time zones as they are today |

It exits with 0 when no problem was found, with 1 when there was one, and with 2 when it could not do it. `--json` answers for a program.

[All of it](https://github.com/priemskiyyy/noon/blob/main/docs/command-line.md)
