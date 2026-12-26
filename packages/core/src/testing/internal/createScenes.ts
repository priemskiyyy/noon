import { createNightScene } from "src/testing/internal/createNightScene";
import { nights } from "src/testing/nights";
import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Night } from "src/types/Night";
import { noon } from "src/utils/noon";

// From eleven hours behind to fourteen ahead, one of them by a quarter of an hour.
const ZONES = [
  "Pacific/Pago_Pago",
  "America/New_York",
  "Europe/Berlin",
  "Asia/Kathmandu",
  "Asia/Tokyo",
  "Pacific/Kiritimati",
];

// By an hour, by half an hour, and at midnight, on both sides of the equator.
const CHANGING = [
  "Europe/Berlin",
  "America/New_York",
  "Australia/Lord_Howe",
  "Africa/Cairo",
  "America/Santiago",
];

const DAYS: Day[] = ["2026-01-15", "2026-07-15"];
const CLOCKS: Clock[] = ["00:00", "07:59", "08:00", "12:30", "23:30"];

const listOrdinary = () =>
  ZONES.flatMap((zone) =>
    DAYS.map((day) => ({
      zone,
      day,
      moments: CLOCKS.map((clock) => noon(zone).at(day, clock)),
      clocks: CLOCKS,
    })),
  );

const listNights = (zones: string[], year: number, kind: Night["kind"]) =>
  zones.flatMap((zone) =>
    nights(zone, year).flatMap((night) => {
      if (night.kind !== kind) {
        return [];
      }

      return [createNightScene(zone, night)];
    }),
  );

/** Everywhere that `attack` goes, by what is special about it. */
export const createScenes = () => [
  { situation: "on an ordinary day", scenes: listOrdinary() },
  {
    situation: "on a night when the clocks go forward",
    scenes: listNights(CHANGING, 2026, "skipped"),
  },
  {
    situation: "on a night when the clocks go back",
    scenes: listNights(CHANGING, 2026, "repeated"),
  },
  {
    situation: "on a day that a country leaves out",
    scenes: listNights(["Pacific/Apia"], 2011, "skipped").slice(-1),
  },
];
