/**
 * A moment, which is the same everywhere: a `Date`, or the milliseconds that `Date.now()` gives.
 *
 * @example
 * ```ts
 * const isPast = (moment: Moment) => new Date(moment).getTime() < Date.now();
 * ```
 */
export type Moment = Date | number;
