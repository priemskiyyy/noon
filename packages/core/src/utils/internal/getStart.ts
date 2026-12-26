import type { Day } from "src/types/Day";
import { readDay } from "src/utils/internal/readDay";
import { refuse } from "src/utils/internal/refuse";

/** What a wall shows when this day begins. */
export const getStart = (day: Day) =>
  readDay(day) ?? refuse(day, "a day", '"2026-12-25"');
