import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Moment } from "src/types/Moment";
import type { Seen } from "src/types/Seen";
import type { Visit } from "src/types/Visit";
import type { Weekday } from "src/types/Weekday";

/** What `noon()` knows about one place. */
export type Place = {
  /** The day that it is there now. */
  today: () => Day;

  /** The day that it is there at another moment. */
  day: (moment: Moment) => Day;

  /**
   * When it is this time there, on this day. Where the clocks skip the time, that is the first moment after it, and where it comes twice, the first one.
   *
   * @example
   * ```ts
   * noon("Europe/Berlin").at("2026-12-26", "09:00"); // 2026-12-26T08:00:00.000Z
   * ```
   */
  at: (day: Day, clock: Clock) => Date;

  /**
   * When it is this time there next. Always later than now, also when it is this time now.
   *
   * @example
   * ```ts
   * noon(person.zone).next("09:00", { on: ["monday", "friday"] });
   * ```
   */
  next: (clock: Clock, options?: { on: Weekday | Weekday[] }) => Date;

  /**
   * Whether it is quiet there now: `null` when it is not, or the moment at which it ends. The hours may go over midnight. From a time until the same time is never quiet.
   *
   * @example
   * ```ts
   * const morning = noon(person.zone).quiet({ from: "22:00", until: "08:00" });
   *
   * if (morning === null) {
   *   send(message);
   * }
   * ```
   */
  quiet: (hours: { from: Clock; until: Clock }) => Date | null;

  /**
   * What the visit of now is, compared with the last one, and what to keep of it. `null` is for somebody who was never here.
   *
   * A day is missed only when it was missed both where the person was and where they are now, so a flight breaks no streak.
   *
   * @example
   * ```ts
   * const seen = noon(person.zone).visit(person.last);
   *
   * await save({ last: seen.visit });
   * ```
   */
  visit: (last: Visit | null) => Seen;
};
