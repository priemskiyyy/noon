import { inspect } from "node:util";
import { CommandError } from "src/utils/CommandError";

/** With the place where it happened, as a file may import a hundred others. What Noon refuses says enough itself. */
export const describeError = (error: unknown) => {
  if (error instanceof CommandError || error instanceof RangeError) {
    return error.message;
  }

  if (error instanceof Error && error.cause !== undefined) {
    return `${error.message}\n\n${inspect(error.cause)}`;
  }

  return inspect(error);
};
