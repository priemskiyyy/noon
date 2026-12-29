import { copy } from "src/testing/internal/copy";
import { SENTENCES } from "src/testing/internal/SENTENCES";
import { show } from "src/testing/internal/show";
import { WAYS } from "src/testing/internal/WAYS";
import type { Answerer } from "src/types/Answerer";
import type { AttackOptions } from "src/types/AttackOptions";
import type { Mistake } from "src/types/internal/Mistake";
import type { Questions } from "src/types/Questions";
import * as is from "src/utils/is";

/** Asks one question. `null` is a right answer. */
export const ask = async <Target extends keyof Questions>(
  target: Target,
  question: Questions[Target],
  answer: Answerer<Target>,
  { setNow }: AttackOptions,
): Promise<Mistake | null> => {
  const [first] = WAYS[target];
  const right = show(first(question));
  const sentence = SENTENCES[target](question, right);

  const isRightIn = (zone: string, answered: string) =>
    WAYS[target].some((way) => show(way({ ...question, zone })) === answered);

  if ("now" in question) {
    setNow?.(question.now);
  }

  let given: string;

  try {
    given = show(await answer(copy(question)));
  } catch (error) {
    return {
      sentence: `${sentence}, and yours throws: ${String(error)}`,
      places: [],
    };
  }

  if (isRightIn(question.zone, given)) {
    return null;
  }

  const here = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return {
    sentence: `${sentence}, and yours says ${given}.`,
    places: ["UTC", here].filter(
      (zone) => is.zone(zone) && isRightIn(zone, given),
    ),
  };
};
