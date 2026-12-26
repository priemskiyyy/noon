import { createChance } from "src/testing/internal/createChance";
import { describeMistakes } from "src/testing/internal/describeMistakes";
import { shrink } from "src/testing/internal/shrink";
import type { Chance } from "src/types/internal/Chance";
import type { Finding } from "src/types/internal/Finding";
import type { Mistake } from "src/types/internal/Mistake";
import type { StressOptions } from "src/types/StressOptions";

/** Asks by chance, and tells of the first thing that went wrong, as small as it gets. */
export const findByChance = async <Case>(
  name: string,
  how: {
    create: (chance: Chance) => Case;
    simplify: (found: Case) => Case[];
    run: (found: Case) => Promise<Mistake | null>;
  },
  { runs, seed }: Required<Pick<StressOptions, "runs" | "seed">>,
) => {
  const chance = createChance(seed);
  const findings: Finding<Case>[] = [];

  for (let index = 0; index < runs; index += 1) {
    const found = how.create(chance);
    const mistake = await how.run(found);

    if (mistake !== null) {
      findings.push({ found, mistake });
    }
  }

  const [first] = findings;

  if (first === undefined) {
    return [];
  }

  const smallest = await shrink(first, how.simplify, how.run);

  const text = describeMistakes(
    name,
    runs,
    findings.map(({ mistake }) => mistake),
    smallest.mistake,
  );

  return [`${text} (seed ${seed})`];
};
