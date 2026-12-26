import type { Finding } from "src/types/internal/Finding";
import type { Mistake } from "src/types/internal/Mistake";

/** Makes what went wrong simpler for as long as it goes wrong. */
export const shrink = async <Case>(
  finding: Finding<Case>,
  simplify: (found: Case) => Case[],
  run: (found: Case) => Promise<Mistake | null>,
): Promise<Finding<Case>> => {
  for (const found of simplify(finding.found)) {
    const mistake = await run(found);

    if (mistake !== null) {
      return shrink({ found, mistake }, simplify, run);
    }
  }

  return finding;
};
