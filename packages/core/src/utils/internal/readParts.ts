/** What a pattern finds in a text. A list with one text in it reads like that text, and it is none. */
export const readParts = (pattern: RegExp, value: unknown) => {
  if (typeof value !== "string") {
    return [];
  }

  return pattern.exec(value) ?? [];
};
