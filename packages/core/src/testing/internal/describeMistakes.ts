import type { Mistake } from "src/types/internal/Mistake";

const describePlace = (zone: string) => {
  if (zone === "UTC") {
    return zone;
  }

  return `${zone}, where this machine is`;
};

/** How often it was wrong, and one of them in words. Where somebody forgot the zone, all of them are right somewhere else. That one of them is may be an accident, so it is not said. */
export const describeMistakes = (
  name: string,
  asked: number,
  mistakes: Mistake[],
  { sentence, places }: Mistake,
) => {
  const text = `${name}: wrong ${mistakes.length} of ${asked} times. ${sentence}`;

  const [elsewhere] = places.filter((zone) =>
    mistakes.every((mistake) => mistake.places.includes(zone)),
  );

  if (elsewhere === undefined) {
    return text;
  }

  return `${text} Every wrong answer is right in ${describePlace(elsewhere)}.`;
};
