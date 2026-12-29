import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Moment } from "src/types/Moment";
import type { NoonOptions } from "src/types/NoonOptions";
import type { Place } from "src/types/Place";
import type { Wall } from "src/types/Wall";
import { UNITS } from "src/utils/constants/UNITS";
import { WEEKDAYS } from "src/utils/constants/WEEKDAYS";
import { days } from "src/utils/days";
import { findMoments } from "src/utils/internal/findMoments";
import { getDeviceWall } from "src/utils/internal/getDeviceWall";
import { getDeviceZone } from "src/utils/internal/getDeviceZone";
import { getStart } from "src/utils/internal/getStart";
import { getTime } from "src/utils/internal/getTime";
import { getWall } from "src/utils/internal/getWall";
import { readMoment } from "src/utils/internal/readMoment";
import { readVisit } from "src/utils/internal/readVisit";
import { refuse } from "src/utils/internal/refuse";
import { toDay } from "src/utils/internal/toDay";
import * as is from "src/utils/is";

/**
 * One place: what day it is there, when it is a time there, whether it is quiet, and whether somebody missed a day.
 *
 * Without a zone it is this device. On a server that is the server, so a person whose zone may be missing does not compile.
 *
 * @example
 * ```ts
 * const berlin = noon("Europe/Berlin");
 *
 * berlin.today(); // "2026-12-25"
 * berlin.next("09:00"); // a Date
 * ```
 */
export function noon(zone?: undefined, options?: NoonOptions): Place;
export function noon(zone: string, options?: NoonOptions): Place;

export function noon(
  zone?: string,
  { now = () => Date.now() }: NoonOptions = {},
): Place {
  const named = zone === undefined ? null : getWall(zone);
  // Asked for each answer, as this device may have moved since the last one.
  const getHere = () => named ?? getDeviceWall();
  const readNow = () => readMoment(now());

  const getDay = (moment: Moment) => toDay(getHere()(readMoment(moment)));

  const getFirst = (wall: Wall, day: Day, clock: Clock) =>
    Math.min(...findMoments(wall, getStart(day) + getTime(clock)));

  return {
    today: () => getDay(now()),

    day: getDay,

    at: (day, clock) => new Date(getFirst(getHere(), day, clock)),

    next: (clock, { on } = { on: WEEKDAYS }) => {
      const wall = getHere();
      const wanted = [on].flat();
      const moment = readNow();
      const first = toDay(wall(moment));

      const refuseWeekdays = () =>
        refuse(on, "a weekday or a list of them", '"monday"');

      if (!wanted.every(is.weekday)) {
        return refuseWeekdays();
      }

      // Eight days hold every weekday, and today's a second time for when its hour has passed. Where the clocks go back over midnight, the day after has passed as well, so there is a ninth.
      for (let ahead = 0; ahead < 9; ahead += 1) {
        const day = days.add(first, ahead);

        if (!wanted.includes(days.weekday(day))) {
          continue;
        }

        const next = getFirst(wall, day, clock);

        if (next > moment) {
          return new Date(next);
        }
      }

      // There was no weekday in the list.
      return refuseWeekdays();
    },

    quiet: ({ from, until }) => {
      const wall = getHere();
      const start = getTime(from);
      const end = getTime(until);
      const moment = readNow();
      const first = getStart(toDay(wall(moment)));

      const isQuiet = (when: number) => {
        // Before 1970 the rest is below zero.
        const time = (wall(when) + UNITS.d * 1_000_000) % UNITS.d;

        if (start <= end) {
          return time >= start && time < end;
        }

        return time >= start || time < end;
      };

      if (!isQuiet(moment)) {
        return null;
      }

      // It ends today or tomorrow. The clocks may skip that end, and then it is a day later. They may also go back over midnight, and then it ends on the day before.
      const ends = [-1, 0, 1, 2]
        .flatMap((ahead) => findMoments(wall, first + ahead * UNITS.d + end))
        .filter((each) => each > moment && !isQuiet(each));

      return new Date(Math.min(...ends));
    },

    visit: (last) => {
      const here = zone ?? getDeviceZone();
      // The day and the zone are kept together, so both have to come from this name.
      const wallHere = getWall(here);
      const getDayHere = (when: number) => toDay(wallHere(when));
      const moment = readNow();
      const visit = { day: getDayHere(moment), zone: here };

      if (last === null) {
        return { kind: "first", visit };
      }

      const { day, zone: before } = readVisit(last);
      const passed = days.between(day, visit.day);
      const there = noon(before);

      // Who flew west may be on the day before. A day never goes back.
      if (passed <= 0) {
        return { kind: "again", visit: { day, zone: here } };
      }

      // Nobody kept the hour of the last visit. At the end of that day it was the next one already for whoever is east of there, and in doubt nothing was missed.
      const latest = there.at(days.add(day, 1), "00:00").getTime() - 1;

      const missed =
        Math.min(
          days.between(day, there.day(moment)),
          days.between(getDayHere(latest), visit.day),
        ) - 1;

      if (missed <= 0) {
        return { kind: "next", visit };
      }

      return { kind: "missed", days: missed, visit };
    },
  };
}
