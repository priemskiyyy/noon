import { is, ms } from "src/index";
import type { Duration } from "src/index";
import { callUntyped } from "src/utils/callUntyped.fixture";
import { expect, test } from "vitest";

test.each<[Duration, number]>([
  ["0ms", 0],
  ["250ms", 250],
  ["5s", 5_000],
  ["10m", 600_000],
  ["12h", 43_200_000],
  ["30d", 2_592_000_000],
  ["1.5h", 5_400_000],
  ["0.5ms", 1],
  // A machine calculates 2009.9999999999998 and 1004.9999999999999 here.
  ["2.01s", 2_010],
  ["1.005s", 1_005],
])("%s", (duration, expected) => {
  expect(ms(duration)).toBe(expected);
  expect(is.duration(duration)).toBe(true);
});

// TypeScript lets these through, because `${number}` is more than a number in a text.
test.each<Duration>(["-1s", "1e3s", "0x10s", ".5s", "5.s", "+5s", " 5s"])(
  "%s compiles, and is refused",
  (duration) => {
    expect(() => ms(duration)).toThrow(
      new RangeError(`"${duration}" is not a duration. Write it like "5s".`),
    );
    expect(is.duration(duration)).toBe(false);
  },
);

test.each(["5", "", "5 s", "5S", "1w", "5sec", "5s ", "NaNs", "5s\n", "٥s"])(
  "%j is refused",
  (text) => {
    expect(() => callUntyped(ms, text)).toThrow(
      "is not a duration. Write it like",
    );
    expect(is.duration(text)).toBe(false);
  },
);

test("a number too large to be exact is no duration", () => {
  expect(is.duration(`${"9".repeat(400)}d`)).toBe(false);
  expect(is.duration("104249991d")).toBe(true);
  expect(is.duration("104249992d")).toBe(false);
});
