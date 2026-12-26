import type { Clock } from "src/types/Clock";
import type { Random } from "src/types/internal/Random";
import type { Stay } from "src/types/internal/Stay";

/** What questions are made of. */
export type Chance = Random & {
  /** Somewhere at some time, and a way to get times that matter there. */
  stay: () => Stay & { getClock: () => Clock };
};
