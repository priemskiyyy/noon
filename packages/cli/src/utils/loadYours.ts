import type { Yours } from "@priemskiyyy/noon/testing";
import type { Io } from "src/types/Io";
import { CommandError } from "src/utils/CommandError";

const HINT =
  "It needs your code as its default export or as `yours`: export const yours = { next: ({ zone, now, clock }) => … }";

const isObject = (value: unknown): value is object =>
  typeof value === "object" && value !== null;

const read = (from: unknown, name: string): unknown => {
  if (!isObject(from)) {
    return undefined;
  }

  return Reflect.get(from, name);
};

/** The code that somebody wants to be asked. It throws, with a hint, when there is none. */
export const loadYours = async (file: string | undefined, { load }: Io) => {
  if (file === undefined) {
    throw new CommandError(`Which file? ${HINT}`);
  }

  let loaded: unknown;

  try {
    loaded = await load(file);
  } catch (error) {
    throw new Error(`${file} could not be loaded.`, { cause: error });
  }

  const main = read(loaded, "default");

  // Of a file for `require`, all of its exports are the default. What is in it, `attack` and `stress` look at themselves.
  const yours: Yours | undefined = [
    read(loaded, "yours"),
    read(main, "yours"),
    main,
  ].find(isObject);

  if (yours === undefined) {
    throw new CommandError(`${file} exports nothing to ask. ${HINT}`);
  }

  return yours;
};
