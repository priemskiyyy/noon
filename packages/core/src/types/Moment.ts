/**
 * A moment, which is the same everywhere: a `Date`, or the milliseconds that `Date.now()` gives.
 *
 * @example
 * ```ts
 * type Reminder = { text: string; at: Moment };
 * ```
 */
export type Moment = Date | number;
