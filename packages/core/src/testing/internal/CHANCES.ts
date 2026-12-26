import type { Chance } from "src/types/internal/Chance";
import type { Questions } from "src/types/Questions";
import { WEEKDAYS } from "src/utils/constants/WEEKDAYS";
import { days } from "src/utils/days";
import { noon } from "src/utils/noon";

type Chances = {
  [Target in keyof Questions]: (chance: Chance) => Questions[Target];
};

const createHours = ({ stay }: Chance) => {
  const { zone, now, getClock } = stay();
  const from = getClock();
  let until = getClock();

  // From a time until the same time is never for Noon, and may be always for somebody else.
  while (until === from) {
    until = getClock();
  }

  return { zone, now, from, until };
};

/** One question by chance, for each thing that your code may answer. */
export const CHANCES: Chances = {
  today: ({ stay }) => {
    const { zone, now } = stay();

    return { zone, now };
  },
  at: ({ stay, whole }) => {
    const { zone, now, getClock } = stay();
    const day = days.add(noon(zone).day(now), whole(-1, 1));

    return { zone, day, clock: getClock() };
  },
  next: ({ stay }) => {
    const { zone, now, getClock } = stay();

    return { zone, now, clock: getClock() };
  },
  nextOn: ({ stay, pick }) => {
    const { zone, now, getClock } = stay();

    return { zone, now, clock: getClock(), on: pick(WEEKDAYS) };
  },
  isQuiet: createHours,
  quiet: createHours,
};
