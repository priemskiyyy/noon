import type { Wall } from "src/types/Wall";
import { createZoneWall } from "src/utils/internal/createZoneWall";

const walls = new Map<string, Wall>();

// More places than people live in. A formatter takes 30 KB, and somebody could send thousands of names in a header, as "europe/BERLIN" and "+01:23" are names too.
const MOST = 500;

/** The wall of a zone, made once for each, or `null` when this engine does not know it. */
export const findWall = (zone: unknown) => {
  if (typeof zone !== "string") {
    return null;
  }

  const kept = walls.get(zone);

  if (kept !== undefined) {
    return kept;
  }

  const wall = createZoneWall(zone);

  if (wall === null) {
    return null;
  }

  if (walls.size === MOST) {
    walls.clear();
  }

  walls.set(zone, wall);

  return wall;
};
