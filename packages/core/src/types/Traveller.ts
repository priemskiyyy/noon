import type { Clock } from "src/types/Clock";
import type { Duration } from "src/types/Duration";
import type { Place } from "src/types/Place";

/** Somebody for a test, with a clock of their own that stands still until you move it. */
export type Traveller = {
  /** What time it is, in milliseconds. */
  now: () => number;

  /** Where they are. */
  zone: () => string;

  /** What `noon` knows about where they are. */
  here: () => Place;

  /** So much later, at the same place. */
  wait: (duration: Duration) => void;

  /** The next time that it is this time there. */
  waitUntil: (clock: Clock) => void;

  /** So much later, somewhere else. */
  fly: (zone: string, duration: Duration) => void;
};
