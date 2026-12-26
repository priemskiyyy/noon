import { TARGETS } from "src/testing/internal/TARGETS";
import type { Yours } from "src/types/Yours";

/** Your code, when there is something in it to ask. Nothing would be wrong with nothing, and a name with a mistake in it would be left out without a word. */
export const readYours = <Kept>(yours: Yours<Kept>) => {
  const known: string[] = [...TARGETS, "streak"];
  const given = Object.keys(yours);
  const unknown = given.filter((name) => !known.includes(name));

  if (given.length === 0 || unknown.length > 0) {
    throw new RangeError(
      `There is nothing to ask in ${JSON.stringify(given)}. Give at least one of ${known.join(", ")}, and nothing else.`,
    );
  }

  // `{ today: dates.getTody }` is one, and TypeScript lets it through without `exactOptionalPropertyTypes`.
  const empty = Object.entries(yours).find(([, code]) => code === undefined);

  if (empty !== undefined) {
    throw new RangeError(
      `There is nothing behind "${empty[0]}". Look at its name where it comes from.`,
    );
  }

  return yours;
};
