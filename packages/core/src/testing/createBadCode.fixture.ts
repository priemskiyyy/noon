import type { Yours } from "src/types/Yours";
import { days } from "src/utils/days";
import * as is from "src/utils/is";

type Kept = { day: string; count: number };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const readUtcDay = (moment: Date | number) =>
  new Date(moment).toISOString().slice(0, 10);

/** How far the wall there is from UTC at this moment. */
const readOffset = (zone: string, moment: number) => {
  const text = new Date(moment).toLocaleString("sv-SE", { timeZone: zone });

  return (
    Date.parse(`${text.replace(" ", "T")}Z`) - Math.floor(moment / 1000) * 1000
  );
};

const readLocalDay = (zone: string, moment: number) =>
  readUtcDay(moment + readOffset(zone, moment));

const countDays = (from: string, to: string) =>
  (Date.parse(to) - Date.parse(from)) / DAY;

const readTime = (clock: string) => Date.parse(`1970-01-01T${clock}:00Z`);

/** What people write until the first night on which the clocks change. */
export const createBadCode = () =>
  ({
    // The day of the server.
    today: ({ now }) => readUtcDay(now),

    // The offset of the day before.
    at: ({ zone, day, clock }) => {
      const wanted = Date.parse(`${day}T${clock}:00Z`);

      return wanted - readOffset(zone, wanted - DAY);
    },

    // The offset of now.
    next: ({ zone, now, clock }) => {
      const offset = readOffset(zone, now.getTime());
      const wall = now.getTime() + offset;
      const today = wall - (wall % DAY) + readTime(clock);
      const next = today > wall ? today : today + DAY;

      return new Date(next - offset);
    },

    // It forgets that today may be the right day, and its hour not come yet.
    nextOn: ({ zone, now, clock, on }) => {
      for (let ahead = 1; ahead <= 7; ahead += 1) {
        const day = readLocalDay(zone, now.getTime() + ahead * DAY);

        if (is.day(day) && days.weekday(day) === on) {
          const wanted = Date.parse(`${day}T${clock}:00Z`);

          return wanted - readOffset(zone, wanted);
        }
      }

      throw new Error("There is no such weekday.");
    },

    // It forgets that a night goes over midnight.
    isQuiet: ({ zone, now, from, until }) => {
      const wall = now.getTime() + readOffset(zone, now.getTime());
      const time = wall % DAY;

      return time >= readTime(from) && time < readTime(until);
    },

    // It ends at the same time of the day of the server.
    quiet: ({ now, until }) => {
      const end = new Date(`${readUtcDay(now)}T${until}:00Z`);

      return Promise.resolve(end);
    },

    // The day alone, as most apps keep it.
    streak: {
      visit: (last, { zone, now }) => {
        const day = readLocalDay(zone, now.getTime());
        const passed = last === null ? Infinity : countDays(last.day, day);

        if (last !== null && passed === 0) {
          return last;
        }

        if (last !== null && passed === 1) {
          return { day, count: last.count + 1 };
        }

        return { day, count: 1 };
      },
      count: ({ count }) => count,
    },
  }) satisfies Yours<Kept>;
