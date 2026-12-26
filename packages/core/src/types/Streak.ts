/** How your code counts the days in a row on which somebody came. */
export type Streak<Kept> = {
  /** What to keep after a visit. `last` is what was kept after the one before, and `null` at the first. */
  visit: (
    last: Kept | null,
    visit: { zone: string; now: Date },
  ) => Kept | Promise<Kept>;
  /** How many days it is. */
  count: (kept: Kept) => number;
};
