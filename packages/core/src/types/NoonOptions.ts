export type NoonOptions = {
  /** What time it is, in milliseconds. `Date.now` when it is left out. */
  now?: () => number;
};
