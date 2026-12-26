import { createStory } from "src/testing/internal/createStory";
import { expect, test } from "vitest";

const home = { zone: "Europe/Berlin", now: new Date("2026-12-24T08:00:00Z") };

const readExpected = (moment: string) =>
  createStory([home, { zone: "Asia/Tokyo", now: new Date(moment) }]).map(
    ({ expected }) => expected,
  );

test("a short flight keeps the streak, and nobody can say it of a long one", () => {
  expect(readExpected("2026-12-25T06:59:59.999Z")).toEqual([null, "not fewer"]);
  expect(readExpected("2026-12-25T07:00:00Z")).toEqual([null, null]);
  expect(readExpected("2026-12-27T08:00:00Z")).toEqual([null, null]);
});
