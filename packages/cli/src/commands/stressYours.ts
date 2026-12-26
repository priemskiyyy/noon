import { stress } from "@priemskiyyy/noon/testing";
import type { Command } from "src/types/Command";
import { count } from "src/utils/count";
import { loadYours } from "src/utils/loadYours";

export const stressYours: Command = {
  words: ["file"],
  options: ["runs", "seed"],
  says: "the same by chance, in any zone and at any time",
  run: async ({ words: [file], amounts, io }) => {
    const yours = await loadYours(file, io);
    const asked = Object.keys(yours);
    const { runs = 1000, seed = 1 } = amounts;

    return {
      text: `Asked for ${asked.join(", ")}, ${count(runs, "time")} each with the seed ${seed}.`,
      data: { asked, runs, seed },
      problems: await stress(yours, { runs, seed }),
    };
  },
};
