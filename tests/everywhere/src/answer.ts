import { is, noon } from "@priemskiyyy/noon";
import type { Clock, Day } from "@priemskiyyy/noon";

const readClock = (text: string | undefined): Clock => {
  if (!is.clock(text)) {
    throw new Error(`${text} is a time, and Noon says that it is none.`);
  }

  return text;
};

const readDay = (text: string | undefined): Day => {
  if (!is.day(text)) {
    throw new Error(`${text} is a day, and Noon says that it is none.`);
  }

  return text;
};

/** What Noon says to a question of the oracle, such as "next Europe/Berlin 1774746000000 02:30". */
export const answer = (question: string) => {
  const [kind, zone = "", first, second, third] = question.split(" ");
  const place = noon(zone, { now: () => Number(first) });

  if (kind === "day") {
    return place.today();
  }

  if (kind === "at") {
    return `${place.at(readDay(first), readClock(second)).getTime()}`;
  }

  if (kind === "next") {
    return `${place.next(readClock(second)).getTime()}`;
  }

  if (kind === "quiet") {
    const end = place.quiet({
      from: readClock(second),
      until: readClock(third),
    });

    // As Python writes it.
    return `${end?.getTime() ?? "None"}`;
  }

  throw new Error(`Nobody can answer "${question}".`);
};
