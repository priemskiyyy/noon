/** A text and a list are shown as they are written in code, and everything else as it is. */
const show = (value: unknown) => {
  if (typeof value === "string" || typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
};

/** Says what was wrong, and how a right one looks. Nothing is guessed. */
export const refuse = (
  value: unknown,
  what: string,
  example: string,
): never => {
  throw new RangeError(
    `${show(value)} is not ${what}. Write it like ${example}.`,
  );
};
