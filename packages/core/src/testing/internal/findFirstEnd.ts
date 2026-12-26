import type { Questions } from "src/types/Questions";
import { UNITS } from "src/utils/constants/UNITS";
import { getWall } from "src/utils/internal/getWall";
import { noon } from "src/utils/noon";

/** The first minute that is not quiet, counted one by one. It is another one than Noon gives where the hours begin inside an hour that comes twice: then it is quiet, not quiet, and quiet again. */
export const findFirstEnd = ({
  zone,
  now,
  from,
  until,
}: Questions["quiet"]) => {
  const wall = getWall(zone);
  let moment = now.getTime();

  const findEnd = () =>
    noon(zone, { now: () => moment })
      .quiet({ from, until })
      ?.getTime() ?? null;

  const end = findEnd();

  // Only a change of the clocks could make it another one, and counting takes long.
  if (end === null || wall(end) - end === wall(moment) - moment) {
    return end;
  }

  while (findEnd() !== null) {
    moment = Math.floor(moment / UNITS.m + 1) * UNITS.m;
  }

  return moment;
};
