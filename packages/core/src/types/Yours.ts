import type { Answerers } from "src/types/Answerers";
import type { Streak } from "src/types/Streak";

/**
 * Your own code for `attack` and `stress`. Give them what you have, and leave out the rest.
 *
 * @example
 * ```ts
 * const yours: Yours<MyStreak> = {
 *   today: ({ zone, now }) => getLocalDay(now, zone),
 *   next: ({ zone, now, clock }) => getNextReminder({ zone, now, clock }),
 *   streak: { visit: advanceStreak, count: (streak) => streak.days },
 * };
 * ```
 */
export type Yours<Kept = unknown> = Answerers & { streak?: Streak<Kept> };
