import { is } from "src/index";

/** So many minutes after midnight, as the wall shows it. */
export const toClock = (minutes: number) => {
  const text = [Math.floor(minutes / 60), minutes % 60]
    .map((part) => `${part}`.padStart(2, "0"))
    .join(":");

  if (!is.clock(text)) {
    throw new Error(`${minutes} minutes are not in a day.`);
  }

  return text;
};
