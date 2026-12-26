import type { Day } from "src/types/Day";

/**
 * What an app keeps of the last time it saw somebody. Both of it, because with the day alone a flight breaks a streak.
 *
 * @example
 * ```ts
 * const last: Visit = { day: "2026-12-25", zone: "Europe/Berlin" };
 * ```
 */
export type Visit = { day: Day; zone: string };
