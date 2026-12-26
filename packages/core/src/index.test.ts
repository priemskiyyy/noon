import { expect, test } from "vitest";
import * as noon from "@priemskiyyy/noon";

test("exports nothing by accident", () => {
  expect(Object.keys(noon)).toEqual(["days", "is", "ms", "noon"]);
  expect(Object.keys(noon.days)).toEqual(["add", "between", "weekday"]);
  expect(new Set(Object.keys(noon.is))).toEqual(
    new Set(["clock", "day", "duration", "weekday", "zone"]),
  );
  expect(new Set(Object.keys(noon.noon("UTC")))).toEqual(
    new Set(["at", "day", "next", "quiet", "today", "visit"]),
  );
});
