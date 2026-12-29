import type { Moment } from "src/types/Moment";
import { refuse } from "src/utils/internal/refuse";

// The years that a day can have. `Date.UTC` takes the year 50 for 1950.
const FIRST = Date.UTC(1000, 0);
const LAST = Date.UTC(10_000, 0) - 1;

/** In whole milliseconds. A date that is none would answer something further down, so it is refused here. */
export const readMoment = (given: Moment | null) => {
  // Code without types may give the `null` of a database.
  const value =
    given !== null && typeof given === "object" ? given.getTime() : given;

  // JSON gives a text for a date, and one like "0" would pass for a number.
  if (typeof value === "number" && value >= FIRST && value <= LAST) {
    return Math.floor(value);
  }

  return refuse(value, "a moment", "new Date()");
};
