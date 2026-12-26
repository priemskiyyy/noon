import type { Answers } from "src/types/Answers";

/** An answer as it stands in a sentence. Two answers are the same when they look the same. */
export const show = (answer: Answers[keyof Answers]) => {
  if (typeof answer === "number" || answer instanceof Date) {
    // Where `toISOString` throws, this says null.
    return new Date(answer).toJSON() ?? "no moment at all";
  }

  return JSON.stringify(answer) ?? "nothing";
};
