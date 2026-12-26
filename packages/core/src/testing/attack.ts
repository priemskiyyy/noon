import { ask } from "src/testing/internal/ask";
import { createLives } from "src/testing/internal/createLives";
import { createScenes } from "src/testing/internal/createScenes";
import { describeMistakes } from "src/testing/internal/describeMistakes";
import { QUESTIONS } from "src/testing/internal/QUESTIONS";
import { readYours } from "src/testing/internal/readYours";
import { runStory } from "src/testing/internal/runStory";
import { TARGETS } from "src/testing/internal/TARGETS";
import type { Answerer } from "src/types/Answerer";
import type { Answerers } from "src/types/Answerers";
import type { AttackOptions } from "src/types/AttackOptions";
import type { Mistake } from "src/types/internal/Mistake";
import type { Questions } from "src/types/Questions";
import type { Streak } from "src/types/Streak";
import type { Yours } from "src/types/Yours";

/** The mistakes in one situation. */
const listMistakes = async <Target extends keyof Questions>(
  target: Target,
  questions: Questions[Target][],
  answer: Answerer<Target>,
  options: AttackOptions,
) => {
  const mistakes: Mistake[] = [];

  for (const question of questions) {
    const mistake = await ask(target, question, answer, options);

    if (mistake !== null) {
      mistakes.push(mistake);
    }
  }

  return mistakes;
};

const attackTarget = async <Target extends keyof Questions>(
  target: Target,
  answerers: Answerers,
  options: AttackOptions,
) => {
  const answer = answerers[target];
  const found: string[] = [];

  if (answer === undefined) {
    return found;
  }

  for (const { situation, scenes } of createScenes()) {
    const questions = scenes.flatMap(QUESTIONS[target]);
    const mistakes = await listMistakes(target, questions, answer, options);
    const [first] = mistakes;

    // One of them is enough to look at.
    if (first !== undefined) {
      found.push(
        describeMistakes(
          `${target}, ${situation}`,
          questions.length,
          mistakes,
          first,
        ),
      );
    }
  }

  return found;
};

const attackStreak = async <Kept>(
  streak: Streak<Kept> | undefined,
  options: AttackOptions,
) => {
  const found: string[] = [];

  if (streak === undefined) {
    return found;
  }

  for (const { situation, stays } of createLives()) {
    const mistake = await runStory(stays, streak, options);

    if (mistake !== null) {
      found.push(`streak, ${situation}: ${mistake.sentence}`);
    }
  }

  return found;
};

/**
 * Asks your own code for days and times where such code goes wrong: far from UTC, on the nights when the clocks change, over midnight, and after a flight. It says in words what is wrong, and where. Empty is good.
 *
 * Noon knows the answers, and Python was the judge of Noon.
 *
 * @example
 * ```ts
 * expect(
 *   await attack({
 *     next: ({ zone, now, clock }) => getNextReminder(zone, clock, now),
 *     streak: { visit: advanceStreak, count: (streak) => streak.days },
 *   }),
 * ).toEqual([]);
 * ```
 */
export const attack = async <Kept = unknown>(
  given: Yours<Kept>,
  options: AttackOptions = {},
): Promise<string[]> => {
  const yours = readYours(given);
  const found: string[] = [];

  for (const target of TARGETS) {
    found.push(...(await attackTarget(target, yours, options)));
  }

  return [...found, ...(await attackStreak(yours.streak, options))];
};
