import { listBefore } from "src/testing/internal/listBefore";
import { readWall } from "src/testing/internal/readWall";
import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Questions } from "src/types/Questions";
import { UNITS } from "src/utils/constants/UNITS";
import { getTime } from "src/utils/internal/getTime";

type Simpler = {
  [Target in keyof Questions]: (
    question: Questions[Target],
  ) => Questions[Target][];
};

const ZONES = ["UTC", "Europe/Berlin", "America/New_York"];
const DAYS: Day[] = ["2026-01-01", "2026-07-01"];

const roundDown = (value: number, unit: number) =>
  Math.floor(value / unit) * unit;

const listZones = <Question extends { zone: string }>(question: Question) =>
  listBefore(ZONES, question.zone).map((zone) => ({ ...question, zone }));

const listMoments = <Question extends { now: Date }>(question: Question) => {
  const now = question.now.getTime();

  const moments = [UNITS.d, UNITS.h, UNITS.m].map((unit) =>
    roundDown(now, unit),
  );

  return listBefore(moments, now).map((moment) => ({
    ...question,
    now: new Date(moment),
  }));
};

const listClocks = (clock: Clock) => {
  const { clock: hour } = readWall(roundDown(getTime(clock), UNITS.h));

  return listBefore<Clock>(["00:00", "12:00", hour], clock);
};

const listTimes = <Question extends { clock: Clock }>(question: Question) =>
  listClocks(question.clock).map((clock) => ({ ...question, clock }));

const listHours = (question: Questions["quiet"]) =>
  [
    ...listZones(question),
    ...listMoments(question),
    ...listClocks(question.from).map((from) => ({ ...question, from })),
    ...listClocks(question.until).map((until) => ({ ...question, until })),
  ].filter(({ from, until }) => from !== until);

/** The same question a little simpler, in every way there is. */
export const SIMPLER: Simpler = {
  today: (question) => [...listZones(question), ...listMoments(question)],
  at: (question) => [
    ...listZones(question),
    ...listBefore(DAYS, question.day).map((day) => ({ ...question, day })),
    ...listTimes(question),
  ],
  next: (question) => [
    ...listZones(question),
    ...listMoments(question),
    ...listTimes(question),
  ],
  nextOn: (question) => [
    ...listZones(question),
    ...listMoments(question),
    ...listTimes(question),
  ],
  isQuiet: listHours,
  quiet: listHours,
};
