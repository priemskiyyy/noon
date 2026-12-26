import type { Digit } from "src/types/internal/Digit";

type Hour = `${0 | 1}${Digit}` | `2${0 | 1 | 2 | 3}`;

type Minute = `${0 | 1 | 2 | 3 | 4 | 5}${Digit}`;

/**
 * A time on a wall, from "00:00" to "23:59".
 *
 * @example
 * ```ts
 * const reminder: Clock = "09:00";
 * ```
 */
export type Clock = `${Hour}:${Minute}`;
