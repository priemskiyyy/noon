import type { Duration } from "src/types/Duration";
import { readDuration } from "src/utils/internal/readDuration";
import { refuse } from "src/utils/internal/refuse";

/**
 * A duration in milliseconds.
 *
 * @example
 * ```ts
 * ms("5s"); // 5000
 * ms("1.5h"); // 5400000
 * ```
 */
export const ms = (duration: Duration) =>
  readDuration(duration) ?? refuse(duration, "a duration", '"5s"');
