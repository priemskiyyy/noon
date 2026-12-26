import { createRandom } from "src/testing/internal/createRandom";
import { expect, test } from "vitest";

test("comes out the same for the same seed, and never leaves its limits", () => {
  const draw = (seed: number) => {
    const { whole } = createRandom(seed);

    return Array.from({ length: 1000 }, () => whole(-3, 3));
  };

  expect(draw(7)).toEqual(draw(7));
  expect(draw(7)).not.toEqual(draw(8));
  expect(new Set(draw(0)).size).toBe(7);
  expect(new Set(draw(-1)).size).toBe(7);
  expect(Math.min(...draw(-7))).toBe(-3);
  expect(Math.max(...draw(Date.UTC(2026, 11, 25)))).toBe(3);
});

test("picks everything in a list, and nothing from an empty one", () => {
  const { pick } = createRandom(1);
  const list = ["a", "b", "c"];

  const picked = Array.from({ length: 100 }, () => pick(list));

  expect(new Set(picked)).toEqual(new Set(list));
  expect(() => pick([])).toThrow("There is nothing to pick from.");
});
