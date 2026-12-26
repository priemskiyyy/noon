import type { Questions } from "src/types/Questions";
import { UNITS } from "src/utils/constants/UNITS";
import { getStart } from "src/utils/internal/getStart";
import { getTime } from "src/utils/internal/getTime";
import { getWall } from "src/utils/internal/getWall";
import { noon } from "src/utils/noon";

/**
 * The other right way to read a time that the clocks skip, which `Temporal` and date-fns take: as late behind the change as it would have been behind the last moment before it. Where 02:00 to 03:00 is skipped, 02:30 is 03:30, and Noon says 03:00.
 */
export const findLater = ({ zone, day, clock }: Questions["at"]) => {
  const moment = noon(zone).at(day, clock).getTime();
  const wall = getWall(zone);
  const wanted = getStart(day) + getTime(clock);

  if (wall(moment) === wanted) {
    return moment;
  }

  // What the wall would show if nobody had touched it.
  const untouched = wall(moment - UNITS.s) + UNITS.s;

  return moment + wanted - untouched;
};
