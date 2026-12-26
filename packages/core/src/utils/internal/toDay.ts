import { isDay } from "src/utils/internal/isDay";
import { refuse } from "src/utils/internal/refuse";

/** The day that a wall shows. */
export const toDay = (wall: number) => {
  // JSON says null where `toISOString` throws something that nobody understands.
  const text = JSON.stringify(new Date(wall)).replace(/"|T.*/g, "");

  if (!isDay(text)) {
    return refuse(text, "a day", '"2026-12-25"');
  }

  return text;
};
