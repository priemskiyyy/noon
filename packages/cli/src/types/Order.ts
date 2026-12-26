import type { Amounts } from "src/types/Amounts";

/** What somebody typed behind `noon`, still without a meaning. */
export type Order = {
  name: string | undefined;
  words: string[];
  amounts: Amounts;
  isJson: boolean;
  isHelp: boolean;
};
