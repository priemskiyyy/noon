import type { Stay } from "src/types/internal/Stay";
import { days } from "src/utils/days";
import { noon } from "src/utils/noon";

/**
 * On how many days in a row somebody can have come at most, however one counts: from the first day to the last one, each where they were, or all of them on the wall of one place.
 */
export const countPossibleDays = (stays: Stay[]) => {
  const seen = stays.map(({ zone, now }) => noon(zone).day(now));

  const passed = seen.flatMap((first) =>
    seen.map((second) => days.between(first, second)),
  );

  const onOneWall = stays.map(
    ({ zone }) => new Set(stays.map(({ now }) => noon(zone).day(now))).size,
  );

  return Math.max(...passed.map((count) => count + 1), ...onOneWall);
};
