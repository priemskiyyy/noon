import type { Reading } from "src/types/Reading";
import { refuse } from "src/utils/internal/refuse";
import { toDay } from "src/utils/internal/toDay";
import * as is from "src/utils/is";

/** The number of a wall as somebody reads it, without the seconds. */
export const readWall = (wall: number): Reading => {
  const clock = new Date(wall).toISOString().slice(11, 16);

  if (!is.clock(clock)) {
    return refuse(clock, "a time", '"09:00"');
  }

  return { day: toDay(wall), clock };
};
