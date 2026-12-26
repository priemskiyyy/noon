import { ask } from "src/testing/internal/ask";
import { CHANCES } from "src/testing/internal/CHANCES";
import { createRandomLife } from "src/testing/internal/createRandomLife";
import { findByChance } from "src/testing/internal/findByChance";
import { listShorter } from "src/testing/internal/listShorter";
import { readYours } from "src/testing/internal/readYours";
import { runStory } from "src/testing/internal/runStory";
import { SIMPLER } from "src/testing/internal/SIMPLER";
import { TARGETS } from "src/testing/internal/TARGETS";
import type { Answerers } from "src/types/Answerers";
import type { Questions } from "src/types/Questions";
import type { StressOptions } from "src/types/StressOptions";
import type { Yours } from "src/types/Yours";
import { refuse } from "src/utils/internal/refuse";

const stressTarget = async <Target extends keyof Questions>(
  target: Target,
  answerers: Answerers,
  options: Required<Pick<StressOptions, "runs" | "seed">> & StressOptions,
) => {
  const answer = answerers[target];

  if (answer === undefined) {
    return [];
  }

  return findByChance(
    target,
    {
      create: CHANCES[target],
      simplify: SIMPLER[target],
      run: (question) => ask(target, question, answer, options),
    },
    options,
  );
};

/**
 * What `attack` does on the nights that are known, this does by chance: any zone, any moment from 2015 to 2035, and most of them near a night when the clocks change. Whatever goes wrong is made as simple as it gets. Empty is good.
 *
 * The same seed asks the same again. Give it another one each night, and keep the one that found something.
 *
 * @example
 * ```ts
 * expect(await stress(yours, { runs: 10_000, seed: Date.now() })).toEqual([]);
 * ```
 */
export const stress = async <Kept = unknown>(
  given: Yours<Kept>,
  { runs = 1000, seed = 1, ...options }: StressOptions = {},
): Promise<string[]> => {
  const yours = readYours(given);
  const { streak } = yours;
  const found: string[] = [];

  if (!Number.isInteger(runs) || runs < 1) {
    return refuse(runs, "a number of runs", "1000");
  }

  if (!Number.isInteger(seed)) {
    return refuse(seed, "a seed", "7");
  }

  for (const target of TARGETS) {
    found.push(
      ...(await stressTarget(target, yours, { ...options, runs, seed })),
    );
  }

  if (streak === undefined) {
    return found;
  }

  const life = await findByChance(
    "streak",
    {
      create: createRandomLife,
      simplify: listShorter,
      run: (stays) => runStory(stays, streak, options),
    },
    { runs, seed },
  );

  return [...found, ...life];
};
