import { createStory } from "src/testing/internal/createStory";
import { LAWS } from "src/testing/internal/LAWS";
import type { AttackOptions } from "src/types/AttackOptions";
import type { Mistake } from "src/types/internal/Mistake";
import type { Stay } from "src/types/internal/Stay";
import type { Streak } from "src/types/Streak";

/** Lets your code count one life. `null` is a right count. */
export const runStory = async <Kept>(
  stays: Stay[],
  { visit, count }: Streak<Kept>,
  { setNow }: AttackOptions,
): Promise<Mistake | null> => {
  let kept: Kept | null = null;
  let first: number | null = null;
  let before = 0;

  for (const [index, stay] of createStory(stays).entries()) {
    const { zone, now, expected, most } = stay;

    const visits = stays
      .slice(0, index + 1)
      .map((stay) => `${stay.now.toISOString()} in ${stay.zone}`)
      .join(", then ");

    let after: number;

    setNow?.(now);

    try {
      kept = await visit(kept, { zone, now: new Date(now) });
      after = count(kept);
    } catch (error) {
      return {
        sentence: `After visits at ${visits}, yours throws: ${String(error)}`,
        places: [],
      };
    }

    if (expected !== null && !LAWS[expected].holds(before, after)) {
      return {
        sentence: `After visits at ${visits}, yours says ${after}, and it was ${before} before. ${LAWS[expected].why}`,
        places: [],
      };
    }

    if (first === null) {
      first = after;
    }

    // A count may begin with any number.
    const highest = first + most - 1;

    if (after > highest) {
      return {
        sentence: `After visits at ${visits}, yours says ${after}, and it was ${before} before. By then it can be ${highest} at most, as there were no more days.`,
        places: [],
      };
    }

    before = after;
  }

  return null;
};
