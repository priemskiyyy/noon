import type { Clock, Visit, Weekday } from "@priemskiyyy/noon";

/** Something that a library would keep. */
export type Reminder = {
  zone: string;
  clock: Clock;
  on: Weekday[];
  last: Visit | null;
};
