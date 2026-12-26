import { UNITS } from "src/utils/constants/UNITS";
import { readParts } from "src/utils/internal/readParts";

/** In milliseconds after midnight, or `null` when it is no time. */
export const readClock = (value: unknown) => {
  const [, hour, minute] = readParts(/^([01]\d|2[0-3]):([0-5]\d)$/, value);

  if (hour === undefined) {
    return null;
  }

  return Number(hour) * UNITS.h + Number(minute) * UNITS.m;
};
