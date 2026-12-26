/** Chance that comes out the same again for the same seed. */
export type Random = {
  /** A whole number from `least` to `most`, and both of them too. */
  whole: (least: number, most: number) => number;
  pick: <Each>(list: Each[]) => Each;
};
