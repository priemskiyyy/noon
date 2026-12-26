import type { AttackOptions } from "src/types/AttackOptions";

/**
 * How much `stress` asks.
 *
 * @example
 * ```ts
 * expect(await stress(yours, { runs: 10_000, seed: 7 })).toEqual([]);
 * ```
 */
export type StressOptions = AttackOptions & {
  /** How often it asks for each thing that you give, and `1000` if you say nothing. */
  runs?: number;
  /** The same seed asks the same again. Every finding names its own. */
  seed?: number;
};
