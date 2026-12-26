import { CommandError } from "src/utils/CommandError";

/** This year, when nobody says which. */
export const readYear = (word: string | undefined) => {
  if (word === undefined) {
    return new Date().getFullYear();
  }

  if (!/^[1-9]\d{3}$/.test(word)) {
    throw new CommandError(`"${word}" is not a year. Write it like 2026.`);
  }

  return Number.parseInt(word, 10);
};
