import { is, noon } from "@priemskiyyy/noon";
import { nights } from "@priemskiyyy/noon/testing";
import type { Night } from "@priemskiyyy/noon/testing";
import type { Command } from "src/types/Command";
import { readWord } from "src/utils/readWord";
import { readZone } from "src/utils/readZone";

const WORDS: { [Kind in Night["kind"]]: string } = {
  skipped: "The clocks skip this time, so it is the first moment after it.",
  repeated: "This time comes twice, and it is the first one.",
};

export const findMoment: Command = {
  words: ["zone", "day", "time"],
  options: [],
  says: "when it is this time there, on this day",
  run: ({ words: [first, second, third] }) => {
    const zone = readZone(first);

    const day = readWord(second, is.day, {
      what: "day",
      example: "2026-12-25",
    });

    const clock = readWord(third, is.clock, { what: "time", example: "09:00" });
    const wanted = `${day} ${clock}`;
    const moment = noon(zone).at(day, clock);

    const night = nights(zone, Number.parseInt(day, 10)).find(
      ({ from, until }) =>
        `${from.day} ${from.clock}` <= wanted &&
        wanted < `${until.day} ${until.clock}`,
    );

    const data = { zone, day, clock, moment, kind: night?.kind ?? null };

    if (night === undefined) {
      return { text: moment.toISOString(), data };
    }

    return { text: `${moment.toISOString()}\n${WORDS[night.kind]}`, data };
  },
};
