import { getMessage } from "src/utils/getMessage";
import { expect, test } from "vitest";

test("what an error says, and what anything else is", () => {
  expect(getMessage(new RangeError("no day"))).toBe("no day");
  expect(getMessage("no day")).toBe("'no day'");
  expect(getMessage({ code: 7 })).toBe("{ code: 7 }");
  expect(getMessage(undefined)).toBe("undefined");
});
