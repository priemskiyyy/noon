import type { Wall } from "src/types/Wall";
import { UNITS } from "src/utils/constants/UNITS";

/**
 * Every moment at which the wall shows this: one, or two where the clocks went back over it. Where they skip it, the first moment after.
 *
 * The offset of the day itself is wrong around a change. One of the days before and after it has the right one.
 */
export const findMoments = (wall: Wall, wanted: number) => {
  const offsets = [wanted - UNITS.d, wanted + UNITS.d].map(
    (moment) => wall(moment) - moment,
  );

  let early = wanted - Math.max(...offsets);
  let late = wanted - Math.min(...offsets);

  const found = [early, late].filter((moment) => wall(moment) === wanted);

  if (found.length > 0) {
    return found;
  }

  // The wall is before it at the early one, and behind it at the late one.
  while (late - early > 1) {
    const middle = Math.floor((early + late) / 2);

    if (wall(middle) < wanted) {
      early = middle;
    } else {
      late = middle;
    }
  }

  return [late];
};
