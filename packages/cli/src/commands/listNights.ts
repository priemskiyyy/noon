import { nights } from "@priemskiyyy/noon/testing";
import type { Command } from "src/types/Command";
import { describeNight } from "src/utils/describeNight";
import { readYear } from "src/utils/readYear";
import { readZone } from "src/utils/readZone";

export const listNights: Command = {
  words: ["zone", "year"],
  options: [],
  says: "when the clocks change there, and what they skip or repeat",
  run: ({ words: [first, second] }) => {
    const zone = readZone(first);
    const year = readYear(second);
    const found = nights(zone, year);

    const text =
      found.map(describeNight).join("\n") ||
      `Nobody touches the clocks of ${zone} in ${year}.`;

    return { text, data: { zone, year, nights: found } };
  },
};
