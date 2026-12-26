import { countPossibleDays } from "src/testing/internal/countPossibleDays";
import type { Expected } from "src/types/internal/Expected";
import type { Stay } from "src/types/internal/Stay";
import { UNITS } from "src/utils/constants/UNITS";
import { days } from "src/utils/days";
import { noon } from "src/utils/noon";

const readAtHome = (passed: number): Expected => {
  if (passed === 0) {
    return "same";
  }

  if (passed === 1) {
    return "one more";
  }

  return "fewer";
};

/** The day there at the first of two moments, and how many have passed at the second. */
const readPassed = (zone: string, first: Date, second: Date) => {
  const { day } = noon(zone);

  return { day: day(first), passed: days.between(day(first), day(second)) };
};

/** What has to happen to the count at this visit, or `null` where that is a question of taste. */
const readExpected = (
  earlier: Stay[],
  last: Stay,
  { zone, now }: Stay,
): Expected | null => {
  const here = readPassed(zone, last.now, now);
  const there = readPassed(last.zone, last.now, now);

  // Who came back from the east has seen a later day than this one, and keeps it.
  const hasSeenLater = earlier.some(
    (stay) => noon(stay.zone).day(stay.now) > here.day,
  );

  const isAtHome = zone === last.zone;

  const isSameDay =
    here.passed === 0 && there.passed === 0 && here.day === there.day;

  if (!hasSeenLater && (isAtHome || isSameDay)) {
    return readAtHome(here.passed);
  }

  // Whether a longer flight missed a day, nobody can say for sure. A short one never does.
  if (now.getTime() - last.now.getTime() < 23 * UNITS.h) {
    return "not fewer";
  }

  return null;
};

/** Says of each visit what has to happen to the count, and how many days it may have at most. Nothing is known about the first one. */
export const createStory = (stays: Stay[]) =>
  stays.map((stay, index) => {
    const earlier = stays.slice(0, index);
    const last = earlier.at(-1);
    const most = countPossibleDays([...earlier, stay]);

    if (last === undefined) {
      return { ...stay, most, expected: null };
    }

    return { ...stay, most, expected: readExpected(earlier, last, stay) };
  });
