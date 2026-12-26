import type { Day } from "src/types/Day";
import { UNITS } from "src/utils/constants/UNITS";
import { WEEKDAYS } from "src/utils/constants/WEEKDAYS";
import { getStart } from "src/utils/internal/getStart";
import { readDay } from "src/utils/internal/readDay";
import { refuse } from "src/utils/internal/refuse";
import { toDay } from "src/utils/internal/toDay";

/**
 * Days on a calendar. They need no place, so no clock changes them.
 *
 * @example
 * ```ts
 * days.add("2026-12-31", 1); // "2027-01-01"
 * days.between("2026-12-20", "2026-12-25"); // 5
 * days.weekday("2026-12-25"); // "friday"
 * ```
 */
export const days = {
  /** So many days later, or earlier with a number below zero. */
  add: (day: Day, count: number) => {
    if (!Number.isInteger(count)) {
      return refuse(count, "a number of days", "7");
    }

    return toDay(getStart(day) + count * UNITS.d);
  },

  /** How many days the second one is later. Below zero when it is earlier. */
  between: (from: Day, to: Day) => (getStart(to) - getStart(from)) / UNITS.d,

  weekday: (day: Day) => {
    // A day that does not exist has no weekday.
    const index = new Date(readDay(day) ?? Number.NaN).getUTCDay();

    return WEEKDAYS[index] ?? refuse(day, "a day", '"2026-12-25"');
  },
};
