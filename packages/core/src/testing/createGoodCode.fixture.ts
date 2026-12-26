import type { Visit } from "src/types/Visit";
import type { Yours } from "src/types/Yours";
import { noon } from "src/utils/noon";

type Kept = { last: Visit; count: number };

/** All of it done with Noon. */
export const createGoodCode = () => {
  const there = (zone: string, now: Date) =>
    noon(zone, { now: () => now.getTime() });

  return {
    today: ({ zone, now }) => there(zone, now).today(),
    at: ({ zone, day, clock }) => noon(zone).at(day, clock),
    next: ({ zone, now, clock }) => there(zone, now).next(clock).getTime(),
    nextOn: ({ zone, now, clock, on }) => there(zone, now).next(clock, { on }),
    isQuiet: ({ zone, now, from, until }) =>
      there(zone, now).quiet({ from, until }) !== null,
    quiet: ({ zone, now, from, until }) =>
      there(zone, now).quiet({ from, until }),
    streak: {
      visit: (kept, { zone, now }) => {
        const seen = there(zone, now).visit(kept?.last ?? null);
        const before = kept?.count ?? 0;

        const counts = {
          first: 1,
          again: before,
          next: before + 1,
          missed: 1,
        };

        return { last: seen.visit, count: counts[seen.kind] };
      },
      count: ({ count }) => count,
    },
  } satisfies Yours<Kept>;
};
