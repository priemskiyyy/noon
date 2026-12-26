/**
 * How long something takes: a number and a unit. It is plain text, so it fits into whatever else takes one written like that.
 *
 * @example
 * ```ts
 * const patience: Duration = "1.5h";
 * ```
 */
export type Duration = `${number}${"ms" | "s" | "m" | "h" | "d"}`;
