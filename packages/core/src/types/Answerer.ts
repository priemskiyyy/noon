import type { Answers } from "src/types/Answers";
import type { Questions } from "src/types/Questions";

/** Your own way to answer one of the questions, at once or later. */
export type Answerer<Target extends keyof Questions> = (
  question: Questions[Target],
) => Answers[Target] | Promise<Answers[Target]>;
