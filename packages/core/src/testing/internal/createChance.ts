import { createRandom } from "src/testing/internal/createRandom";
import { readWall } from "src/testing/internal/readWall";
import { nights } from "src/testing/nights";
import type { Clock } from "src/types/Clock";
import type { Chance } from "src/types/internal/Chance";
import { UNITS } from "src/utils/constants/UNITS";

/** Everything that `stress` takes from chance. */
export const createChance = (seed: number): Chance => {
  const { whole, pick } = createRandom(seed);

  const goSomewhere = () => {
    const zone = pick(Intl.supportedValuesOf("timeZone"));
    // No country has left out a day since 2011.
    const year = whole(2015, 2035);

    return { zone, year, changes: nights(zone, year) };
  };

  const getAnyClock = () => readWall(whole(0, 1439) * UNITS.m).clock;

  let place = goSomewhere();

  return {
    whole,
    pick,
    stay: () => {
      // To look for the nights of a year takes longer than ten questions.
      if (whole(1, 10) === 1) {
        place = goSomewhere();
      }

      const { zone, year, changes } = place;

      // Two of three are near a night when the clocks change, if there is one.
      if (changes.length === 0 || whole(1, 3) === 1) {
        const seconds = whole(0, (365 * UNITS.d) / UNITS.s);

        return {
          zone,
          now: new Date(Date.UTC(year, 0) + seconds * UNITS.s),
          getClock: getAnyClock,
        };
      }

      const { moment, from, until } = pick(changes);
      const seconds = whole(-UNITS.d / UNITS.s, UNITS.d / UNITS.s);

      return {
        zone,
        now: new Date(moment.getTime() + seconds * UNITS.s),
        // The hour itself, and any other one.
        getClock: () =>
          pick<Clock>([from.clock, until.clock, getAnyClock(), getAnyClock()]),
      };
    },
  };
};
