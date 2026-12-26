import type { Clock } from "src/types/Clock";
import type { Scene } from "src/types/internal/Scene";
import type { Questions } from "src/types/Questions";
import { days } from "src/utils/days";

type Ask = {
  [Target in keyof Questions]: (scene: Scene) => Questions[Target][];
};

const listTimes = ({ zone, moments, clocks }: Scene) =>
  moments.flatMap((now) => clocks.map((clock) => ({ zone, now, clock })));

/** Over midnight, and from each of the times until the next one. */
const listHours = ({ zone, moments, clocks }: Scene) => {
  const hours: { from: Clock; until: Clock }[] = clocks.flatMap((from, index) =>
    clocks.slice(index + 1, index + 2).map((until) => ({ from, until })),
  );

  hours.push({ from: "22:00", until: "08:00" });

  return moments.flatMap((now) =>
    hours.map((each) => ({ zone, now, ...each })),
  );
};

/** What there is to ask about a scene, for each thing that your code may answer. */
export const QUESTIONS: Ask = {
  today: ({ zone, moments }) => moments.map((now) => ({ zone, now })),
  at: ({ zone, day, clocks }) => clocks.map((clock) => ({ zone, day, clock })),
  next: listTimes,
  nextOn: (scene) =>
    listTimes(scene).flatMap((question, index) =>
      // The same day, the one after it, and one of the others in turn.
      [0, 1, 2 + (index % 5)].map((ahead) => ({
        ...question,
        on: days.weekday(days.add(scene.day, ahead)),
      })),
    ),
  isQuiet: listHours,
  quiet: listHours,
};
