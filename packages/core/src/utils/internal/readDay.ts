import { readParts } from "src/utils/internal/readParts";

/** The midnight that it begins with, as if it were in UTC, or `null` when there is no such day. Whoever writes the year with two digits does not mean the year 26, so those are none either. */
export const readDay = (value: unknown) => {
  const [text] = readParts(/^[1-9]\d{3}-\d{2}-\d{2}$/, value);

  if (text === undefined) {
    return null;
  }

  const start = Date.parse(text);

  // Some engines read 30 February as 2 March.
  if (Number.isNaN(start) || !new Date(start).toISOString().startsWith(text)) {
    return null;
  }

  return start;
};
