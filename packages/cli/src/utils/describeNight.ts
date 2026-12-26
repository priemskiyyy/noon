import type { Night } from "@priemskiyyy/noon/testing";

const WORDS: { [Kind in Night["kind"]]: string } = {
  skipped: "is skipped",
  repeated: "comes twice",
};

/** One night on one line. */
export const describeNight = ({ kind, moment, from, until }: Night) => {
  const start = `${moment.toISOString()}  ${from.day} from ${from.clock} until`;

  if (from.day === until.day) {
    return `${start} ${until.clock} ${WORDS[kind]}`;
  }

  // A country may leave out a whole day.
  return `${start} ${until.day} ${until.clock} ${WORDS[kind]}`;
};
