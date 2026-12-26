import { findFirstEnd } from "src/testing/internal/findFirstEnd";
import { findLater } from "src/testing/internal/findLater";
import { findLaterEnd } from "src/testing/internal/findLaterEnd";
import { findNextLater } from "src/testing/internal/findNextLater";
import { findNextReal } from "src/testing/internal/findNextReal";
import type { Answers } from "src/types/Answers";
import type { Questions } from "src/types/Questions";
import { noon } from "src/utils/noon";

type Way<Target extends keyof Questions> = (
  question: Questions[Target],
) => Answers[Target];

type Ways = {
  [Target in keyof Questions]: [Way<Target>, ...Way<Target>[]];
};

const there = ({ zone, now }: { zone: string; now: Date }) =>
  noon(zone, { now: () => now.getTime() });

/** Every way to answer that is right. The first one is Noon's, and the one to show. */
export const WAYS: Ways = {
  today: [(question) => there(question).today()],
  at: [({ zone, day, clock }) => noon(zone).at(day, clock), findLater],
  next: [
    ({ clock, ...where }) => there(where).next(clock),
    (question) => findNextLater(question, { since: 0 }),
    (question) => findNextLater(question, { since: -1 }),
  ],
  nextOn: [
    ({ clock, on, ...where }) => there(where).next(clock, { on }),
    ({ on, ...question }) => findNextLater(question, { since: 0, on }),
    ({ on, ...question }) => findNextLater(question, { since: -1, on }),
    findNextReal,
  ],
  isQuiet: [
    ({ from, until, ...where }) => there(where).quiet({ from, until }) !== null,
  ],
  quiet: [
    ({ from, until, ...where }) => there(where).quiet({ from, until }),
    findFirstEnd,
    findLaterEnd,
  ],
};
