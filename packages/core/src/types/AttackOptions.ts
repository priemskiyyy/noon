export type AttackOptions = {
  /**
   * For code that looks at the clock itself, and takes no `now`. It is called before each question.
   *
   * @example
   * ```ts
   * await attack(yours, { setNow: (now) => vi.setSystemTime(now) });
   * ```
   */
  setNow?: (now: Date) => void;
};
