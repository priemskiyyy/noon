import type { Amounts } from "src/types/Amounts";
import type { Io } from "src/types/Io";
import type { Report } from "src/types/Report";

export type Command = {
  /** What stands behind its name, in this order. */
  words: string[];
  /** Which of the two amounts mean something to it. */
  options: (keyof Amounts)[];
  /** What it does, in one line. */
  says: string;
  run: (given: {
    words: string[];
    amounts: Amounts;
    io: Io;
  }) => Report | Promise<Report>;
};
