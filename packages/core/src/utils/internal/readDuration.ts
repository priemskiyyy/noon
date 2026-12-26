import { UNITS } from "src/utils/constants/UNITS";
import { readParts } from "src/utils/internal/readParts";

const isUnit = (text: string): text is keyof typeof UNITS => text in UNITS;

/** In milliseconds, or `null` when it is no duration. */
export const readDuration = (value: unknown) => {
  const [, amount, unit = ""] = readParts(
    /^(\d+(?:\.\d+)?)(ms|[smhd])$/,
    value,
  );

  if (!isUnit(unit)) {
    return null;
  }

  // 2.01 seconds are 2009.9999999999998 milliseconds for a computer.
  const length = Math.round(Number(amount) * UNITS[unit]);

  if (!Number.isSafeInteger(length)) {
    return null;
  }

  return length;
};
