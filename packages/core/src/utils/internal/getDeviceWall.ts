import type { Wall } from "src/types/Wall";
import { UNITS } from "src/utils/constants/UNITS";
import { getDeviceZone } from "src/utils/internal/getDeviceZone";
import { getWall } from "src/utils/internal/getWall";

const readDate: Wall = (moment) =>
  moment - new Date(moment).getTimezoneOffset() * UNITS.m;

/**
 * The wall of this device, as it is now. A phone flies, and React Native keeps the old offset in `Date` until the app is started again, while `Intl` has the new zone at once.
 *
 * React Native has `Intl` only in part, so `Date` answers where it is missing or knows no zone.
 */
export const getDeviceWall = () => {
  try {
    const wall = getWall(getDeviceZone());

    // Some engines know the zone and cannot take a date apart.
    wall(0);

    return wall;
  } catch {
    return readDate;
  }
};
