import fc from "fast-check";

const { NOON_LIVES = "1000", NOON_SEED } = process.env;

// Whoever plants bugs asks the same question twice, and both times it has to be the same one.
if (NOON_SEED !== undefined) {
  fc.configureGlobal({ seed: Number(NOON_SEED) });
}

/** So many random lives for each law. `NOON_LIVES=20000 pnpm test:unit` asks for more. */
export const RUNS = Number(NOON_LIVES);
