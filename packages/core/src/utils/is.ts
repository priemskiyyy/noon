import type { Clock } from "src/types/Clock";
import type { Duration } from "src/types/Duration";
import type { Weekday } from "src/types/Weekday";
import { WEEKDAYS } from "src/utils/constants/WEEKDAYS";
import { isDay } from "src/utils/internal/isDay";
import { isZone } from "src/utils/internal/isZone";
import { readClock } from "src/utils/internal/readClock";
import { readDuration } from "src/utils/internal/readDuration";

/**
 * Whether something from elsewhere is what it says. They never throw, whatever they get.
 *
 * @example
 * ```ts
 * if (is.clock(text)) {
 *   noon(person.zone).next(text);
 * }
 * ```
 */
export const is = {
  /** A time on a wall, such as "09:00". */
  clock: (value: unknown): value is Clock => readClock(value) !== null,

  /** A day that exists, such as "2026-12-25". */
  day: isDay,

  /** A duration, such as "5s". */
  duration: (value: unknown): value is Duration => readDuration(value) !== null,

  /** The name of a weekday, such as "monday". */
  weekday: (value: unknown): value is Weekday =>
    WEEKDAYS.some((weekday) => weekday === value),

  /** A time zone that this engine knows, such as "Europe/Berlin". */
  zone: isZone,
};
