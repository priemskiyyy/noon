import { findLater } from "src/testing/internal/findLater";
import type { Questions } from "src/types/Questions";
import type { Weekday } from "src/types/Weekday";
import { days } from "src/utils/days";
import { noon } from "src/utils/noon";

/** The next time, where a skipped one is read as `findLater` does. Then a time of yesterday may still come today, and whoever begins `since` yesterday finds it. */
export const findNextLater = (
  { zone, now, clock }: Questions["next"],
  { since, on }: { since: -1 | 0; on?: Weekday },
) => {
  const today = noon(zone).day(now);

  const moments = Array.from({ length: 9 - since }, (_, index) =>
    days.add(today, index + since),
  ).flatMap((day) => {
    const moment = findLater({ zone, day, clock });

    if (
      moment <= now.getTime() ||
      (on ?? days.weekday(day)) !== days.weekday(day)
    ) {
      return [];
    }

    return [moment];
  });

  return Math.min(...moments);
};
