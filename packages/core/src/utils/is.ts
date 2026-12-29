import type { Clock } from "src/types/Clock";
import type { Duration } from "src/types/Duration";
import type { Weekday } from "src/types/Weekday";
import { WEEKDAYS } from "src/utils/constants/WEEKDAYS";
import { isDay } from "src/utils/internal/isDay";
import { isZone } from "src/utils/internal/isZone";
import { readClock } from "src/utils/internal/readClock";
import { readDuration } from "src/utils/internal/readDuration";

// They never throw, whatever they get. This file is `is`, and each check is an export of its own, so whoever asks one of them does not ship the others.

/** A time on a wall, such as "09:00". */
export const clock = (value: unknown): value is Clock =>
  readClock(value) !== null;

/** A day that exists, such as "2026-12-25". */
export const day = isDay;

/** A duration, such as "5s". */
export const duration = (value: unknown): value is Duration =>
  readDuration(value) !== null;

/** The name of a weekday, such as "monday". */
export const weekday = (value: unknown): value is Weekday =>
  WEEKDAYS.some((name) => name === value);

/** A time zone that this engine knows, such as "Europe/Berlin". */
export const zone = isZone;
