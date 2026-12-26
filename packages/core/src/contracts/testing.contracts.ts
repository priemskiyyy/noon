import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Yours } from "src/types/Yours";
import { attack } from "src/testing/attack";
import { createTraveller } from "src/testing/createTraveller";
import { nights } from "src/testing/nights";
import { stress } from "src/testing/stress";

type Kept = { day: string; count: number };

const advance = (last: Kept | null, { now }: { now: Date }): Kept => ({
  day: now.toISOString(),
  count: (last?.count ?? 0) + 1,
});

declare const start: { zone: string; day: Day; clock: Clock };

// What is right, so that the wrong ones below are wrong for one reason only.
export const right: Yours<Kept> = {
  today: async ({ zone, now }) => `${zone}${now.getTime()}`,
  quiet: ({ now }) => now,
  streak: { visit: advance, count: ({ count }) => count },
};

export const rightInPlace = [
  attack(right),
  attack({ streak: { visit: advance, count: (kept) => kept.count } }),
  stress(
    { at: ({ day, clock }) => Date.parse(`${day}T${clock}`) },
    { runs: 7 },
  ),
];

export const wrong = [
  // @ts-expect-error no such question
  attack({ tomorrow: () => "2026-12-26" }),
  // @ts-expect-error a day is a text
  attack({ today: ({ now }) => now }),
  // @ts-expect-error a moment is no text
  attack({ next: ({ now }) => now.toISOString() }),
  // @ts-expect-error it is called clock
  attack({ next: ({ now, time }) => new Date(now.getTime() + time) }),
  // @ts-expect-error yes or no, and not until when
  attack({ isQuiet: ({ now }) => now }),
  // @ts-expect-error a streak says how to count
  attack({ streak: { visit: advance } }),
  // @ts-expect-error the count gets what the visit keeps
  attack({ streak: { visit: advance, count: (kept: string) => kept.length } }),
  // @ts-expect-error a count is a number
  attack({ streak: { visit: advance, count: ({ day }) => day } }),
  // @ts-expect-error nobody can say what is kept, so its type has to stand somewhere
  attack({ streak: { visit: (kept) => kept, count: (kept) => kept.count } }),
  // @ts-expect-error only stress has a seed
  attack(right, { seed: 7 }),
  // @ts-expect-error a number of runs
  stress(right, { runs: "1000" }),
  // @ts-expect-error a year is a number
  nights("Europe/Berlin", "2026"),
  // @ts-expect-error a traveller starts somewhere
  createTraveller({ day: "2026-12-25", clock: "22:00" }),
  // @ts-expect-error a flight takes its time
  createTraveller(start).fly("Asia/Tokyo"),
  // @ts-expect-error nobody goes back in time
  createTraveller(start).wait(-1),
];
