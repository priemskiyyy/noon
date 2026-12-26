import type { Questions } from "src/types/Questions";
import { days } from "src/utils/days";
import { noon } from "src/utils/noon";

/** The next time on a weekday that there really was. Samoa left out a Friday, and for whoever goes from day to day the next one is a week later. */
export const findNextReal = ({ zone, now, clock, on }: Questions["nextOn"]) => {
  const next = noon(zone, { now: () => now.getTime() }).next(clock, { on });

  if (days.weekday(noon(zone).day(next)) === on) {
    return next;
  }

  return noon(zone, { now: () => next.getTime() }).next(clock, { on });
};
