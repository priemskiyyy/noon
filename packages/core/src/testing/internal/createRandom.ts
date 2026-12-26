import type { Random } from "src/types/internal/Random";

/** Always the same for the same seed. */
export const createRandom = (seed: number): Random => {
  // Lehmer's, which stays exact without any bit operation. Zero would stay zero for ever.
  let state = (Math.abs(seed) % 2_147_483_646) + 1;

  const whole = (least: number, most: number) => {
    state = (state * 48_271) % 2_147_483_647;

    return least + Math.floor((state / 2_147_483_647) * (most - least + 1));
  };

  return {
    whole,
    pick: (list) => {
      const [picked] = list.slice(whole(0, list.length - 1));

      if (picked === undefined) {
        throw new RangeError("There is nothing to pick from.");
      }

      return picked;
    },
  };
};
