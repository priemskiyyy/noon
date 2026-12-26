import { findWall } from "src/utils/internal/findWall";
import { refuse } from "src/utils/internal/refuse";

export const getWall = (zone: string) =>
  findWall(zone) ?? refuse(zone, "a time zone", '"Europe/Berlin"');
