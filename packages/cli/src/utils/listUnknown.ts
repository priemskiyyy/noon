import { is, noon } from "@priemskiyyy/noon";
import type { News } from "src/types/News";

/** What this machine does not know of it, in one sentence or none. */
export const listUnknown = ({ version, zone, day, clock, moment }: News) => {
  if (!is.zone(zone)) {
    return [`It does not know ${zone}, which ${version} has.`];
  }

  const here = noon(zone).at(day, clock).toISOString();

  if (here === moment) {
    return [];
  }

  return [
    `It does not know ${version}. In ${zone} it is ${clock} on ${day} at ${moment}, and here at ${here}.`,
  ];
};
