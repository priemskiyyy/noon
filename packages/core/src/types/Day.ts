import type { Digit } from "src/types/internal/Digit";

type Month = `0${Exclude<Digit, 0>}` | `1${0 | 1 | 2}`;

type DayOfMonth = `0${Exclude<Digit, 0>}` | `${1 | 2}${Digit}` | `3${0 | 1}`;

/**
 * A day on a calendar, without a place. That 30 February does not exist is found when it runs.
 *
 * @example
 * ```ts
 * const christmas: Day = "2026-12-25";
 * ```
 */
export type Day = `${number}-${Month}-${DayOfMonth}`;
