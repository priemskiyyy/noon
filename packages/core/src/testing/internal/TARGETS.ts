import type { Questions } from "src/types/Questions";

const ALL: { [Target in keyof Questions]: Target } = {
  today: "today",
  at: "at",
  next: "next",
  nextOn: "nextOn",
  isQuiet: "isQuiet",
  quiet: "quiet",
};

/** Everything that can be asked, complete because of its type. */
export const TARGETS = Object.values(ALL);
