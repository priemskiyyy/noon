import { noon } from "@priemskiyyy/noon";
import type { Reminder } from "src/types/Reminder";

/** What it returns is left to TypeScript, so that the declarations have to name what Noon returns. */
export const createReminder = ({ zone, clock, on, last }: Reminder) => {
  const there = noon(zone);

  return { there, next: there.next(clock, { on }), seen: there.visit(last) };
};
