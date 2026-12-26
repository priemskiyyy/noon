import type { Clock, Day } from "@priemskiyyy/noon";

/** Something that a version of the time zone rules changed, and that is still so. */
export type News = {
  version: string;
  zone: string;
  day: Day;
  clock: Clock;
  /** When it is this time there, on this day. */
  moment: string;
};
