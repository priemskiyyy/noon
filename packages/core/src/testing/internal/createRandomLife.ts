import type { Chance } from "src/types/internal/Chance";
import type { Stay } from "src/types/internal/Stay";
import { UNITS } from "src/utils/constants/UNITS";

/** Up to twelve visits. Half of the people stay at home, and the others fly now and then. */
export const createRandomLife = ({ stay, whole, pick }: Chance): Stay[] => {
  const { zone: home, now } = stay();
  const isAtHome = pick([true, false]);
  // Who flies comes back within a day, or almost.
  const longest = isAtHome ? 60 * UNITS.h : 26 * UNITS.h;
  const zones = isAtHome ? [home] : [home, stay().zone, stay().zone];

  let moment = now.getTime();

  return Array.from({ length: whole(2, 12) }, () => {
    const next = { zone: pick(zones), now: new Date(moment) };

    moment += whole(60, longest / UNITS.s) * UNITS.s;

    return next;
  });
};
