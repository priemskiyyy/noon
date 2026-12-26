import { inspect } from "node:util";

/** What an error says. Not everything that somebody throws is one. */
export const getMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }

  return inspect(error);
};
