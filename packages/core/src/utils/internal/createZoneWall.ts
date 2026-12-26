import type { Wall } from "src/types/Wall";
import { OLDER_NAMES } from "src/utils/constants/OLDER_NAMES";

/** The wall of a zone, or `null` when this engine does not know it. */
export const createZoneWall = (zone: string): Wall | null => {
  let format: Intl.DateTimeFormat;

  try {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      // Any other one says 12 or 24 at midnight.
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
  } catch {
    const older = OLDER_NAMES.get(zone);

    if (older === undefined) {
      return null;
    }

    return createZoneWall(older);
  }

  return (moment) => {
    const parts = format.formatToParts(moment);

    const read = (wanted: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find(({ type }) => type === wanted)?.value);

    return Date.UTC(
      read("year"),
      read("month") - 1,
      read("day"),
      read("hour"),
      read("minute"),
      read("second"),
    );
  };
};
