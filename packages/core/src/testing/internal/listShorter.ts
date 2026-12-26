import type { Stay } from "src/types/internal/Stay";

/** The same life with one visit less, in every way there is. */
export const listShorter = (stays: Stay[]) =>
  stays.map((left) => stays.filter((stay) => stay !== left));
