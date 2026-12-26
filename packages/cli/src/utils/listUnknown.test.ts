import type { News } from "src/types/News";
import { listUnknown } from "src/utils/listUnknown";
import { expect, test } from "vitest";

const news: News = {
  version: "2030a",
  zone: "Europe/Berlin",
  day: "2026-12-25",
  clock: "09:00",
  moment: "2026-12-25T08:00:00.000Z",
};

test("says nothing about what this machine knows", () => {
  expect(listUnknown(news)).toEqual([]);
});

test("says which version is missing, and what goes wrong without it", () => {
  expect(listUnknown({ ...news, moment: "2026-12-25T07:00:00.000Z" })).toEqual([
    "It does not know 2030a. In Europe/Berlin it is 09:00 on 2026-12-25 at 2026-12-25T07:00:00.000Z, and here at 2026-12-25T08:00:00.000Z.",
  ]);
  expect(listUnknown({ ...news, zone: "Moon/Base" })).toEqual([
    "It does not know Moon/Base, which 2030a has.",
  ]);
});
