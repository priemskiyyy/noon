import { CommandError } from "src/utils/CommandError";

/** What somebody typed, when it is what it has to be. */
export const readWord = <Word extends string>(
  word: string | undefined,
  is: (value: unknown) => value is Word,
  { what, example }: { what: string; example: string },
) => {
  if (word === undefined) {
    throw new CommandError(`Which ${what}? Write it like ${example}.`);
  }

  if (!is(word)) {
    throw new CommandError(
      `"${word}" is not a ${what}. Write it like ${example}.`,
    );
  }

  return word;
};
