import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Traveller } from "src/types/Traveller";
import { getWall } from "src/utils/internal/getWall";
import { ms } from "src/utils/ms";
import { noon } from "src/utils/noon";

/**
 * Somebody for a test, who waits and flies. Nothing is mocked: `now` gives a number that only moves when you say so.
 *
 * @example
 * ```ts
 * const ada = createTraveller({
 *   zone: "Europe/Berlin",
 *   day: "2026-12-25",
 *   clock: "22:00",
 * });
 *
 * const { visit } = ada.here().visit(null);
 *
 * ada.fly("America/New_York", "9h");
 * ada.here().visit(visit).kind; // "next"
 * ```
 */
export const createTraveller = (start: {
  zone: string;
  day: Day;
  clock: Clock;
}): Traveller => {
  let { zone } = start;
  let moment = noon(zone).at(start.day, start.clock).getTime();

  const now = () => moment;
  const here = () => noon(zone, { now });

  return {
    now,
    zone: () => zone,
    here,
    wait: (duration) => {
      moment += ms(duration);
    },
    waitUntil: (clock) => {
      moment = here().next(clock).getTime();
    },
    fly: (to, duration) => {
      // Refused before the time has moved.
      getWall(to);
      moment += ms(duration);
      zone = to;
    },
  };
};
