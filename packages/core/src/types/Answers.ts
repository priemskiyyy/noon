import type { Moment } from "src/types/Moment";

/** What each of the `Questions` is answered with. */
export type Answers = {
  today: string;
  at: Moment;
  next: Moment;
  nextOn: Moment;
  isQuiet: boolean;
  quiet: Moment | null;
};
