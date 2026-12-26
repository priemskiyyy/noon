import { findLater } from "src/testing/internal/findLater";
import { readWall } from "src/testing/internal/readWall";
import type { Questions } from "src/types/Questions";
import { getWall } from "src/utils/internal/getWall";
import { noon } from "src/utils/noon";

/** When it ends for whoever reads a skipped end as `findLater` does: until 02:30 is until 03:30 then, and until 03:00 for Noon. */
export const findLaterEnd = ({
  zone,
  now,
  from,
  until,
}: Questions["quiet"]) => {
  const wall = getWall(zone);
  const end = noon(zone, { now: () => now.getTime() }).quiet({ from, until });

  if (end === null || readWall(wall(end.getTime())).clock === until) {
    return end;
  }

  // The skipped end is on the day that it ends, or on the one before when the clocks go over midnight.
  const ends = [end.getTime(), end.getTime() - 1].map((moment) =>
    findLater({ zone, day: noon(zone).day(moment), clock: until }),
  );

  return Math.min(...ends.filter((moment) => moment >= end.getTime()));
};
