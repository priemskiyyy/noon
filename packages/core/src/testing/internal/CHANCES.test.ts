import { CHANCES } from "src/testing/internal/CHANCES";
import { createChance } from "src/testing/internal/createChance";
import { expect, test } from "vitest";

test("nobody is asked for quiet hours from a time until the same time", () => {
  const chance = createChance(1);

  // One in twelve would be, because the hour of the change is asked for so often.
  const hours = Array.from({ length: 500 }, () => CHANCES.quiet(chance));

  expect(hours.filter(({ from, until }) => from === until)).toEqual([]);
});
