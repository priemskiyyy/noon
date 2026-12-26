import type { Reading } from "src/types/Reading";

/**
 * A moment at which the clocks of a zone change.
 *
 * - `skipped`: no wall shows the times from `from` until just before `until`.
 * - `repeated`: every wall shows them twice.
 */
export type Night = {
  kind: "skipped" | "repeated";
  moment: Date;
  from: Reading;
  until: Reading;
};
