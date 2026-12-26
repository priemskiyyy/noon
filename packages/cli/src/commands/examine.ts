import { noon } from "@priemskiyyy/noon";
import type { Command } from "src/types/Command";
import { getMessage } from "src/utils/getMessage";
import { listUnknown } from "src/utils/listUnknown";
import { NEWS } from "src/utils/NEWS";

const readHere = () => {
  try {
    const { visit } = noon().visit(null);

    return { zone: visit.zone, problems: [] };
  } catch (error) {
    return {
      zone: null,
      problems: [
        `This machine does not say in which zone it is, so noon().visit() refuses: ${getMessage(error)} Set TZ, for example TZ=UTC.`,
      ],
    };
  }
};

export const examine: Command = {
  words: [],
  options: [],
  says: "whether this machine knows the time zones as they are today",
  run: ({ io: { versions } }) => {
    const { zone, problems } = readHere();

    return {
      text: `Node ${versions.node} with the rules of ${versions.tz}, in ${zone ?? "no zone that it could name"}.`,
      data: { ...versions, zone },
      problems: [...problems, ...NEWS.flatMap(listUnknown)],
    };
  },
};
