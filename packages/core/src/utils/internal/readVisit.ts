import type { Visit } from "src/types/Visit";
import { refuse } from "src/utils/internal/refuse";

/** A row of a database may lack the zone, or be no row at all. Then it is named as a whole, because "undefined is not a time zone" would send somebody to the wrong place. */
export const readVisit = (given: Partial<Visit> | undefined) => {
  if (!given?.zone || !given.day) {
    return refuse(
      given,
      "a visit",
      '{ day: "2026-12-25", zone: "Europe/Berlin" }',
    );
  }

  return { day: given.day, zone: given.zone };
};
