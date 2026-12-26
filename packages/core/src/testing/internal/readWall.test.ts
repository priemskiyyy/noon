import { readWall } from "src/testing/internal/readWall";
import { expect, test } from "vitest";

test("reads a wall like somebody who looks at it", () => {
  expect(readWall(Date.UTC(2026, 11, 25, 9, 5, 59))).toEqual({
    day: "2026-12-25",
    clock: "09:05",
  });
});

test("a wall after the year 9999 shows nothing that Noon could read", () => {
  expect(() => readWall(Date.UTC(10_000, 0))).toThrow(RangeError);
});
