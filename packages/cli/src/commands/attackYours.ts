import { attack } from "@priemskiyyy/noon/testing";
import type { Command } from "src/types/Command";
import { loadYours } from "src/utils/loadYours";

export const attackYours: Command = {
  words: ["file"],
  options: [],
  says: "asks your code for the nights and the flights that break dates",
  run: async ({ words: [file], io }) => {
    const yours = await loadYours(file, io);
    const asked = Object.keys(yours);

    return {
      text: `Asked for ${asked.join(", ")}, where such code goes wrong.`,
      data: { asked },
      problems: await attack(yours),
    };
  },
};
