import type { Visit } from "src/types/Visit";

/**
 * What a visit is, compared with the last one. Keep `visit` every time, also after "again": the zone may be a new one.
 *
 * - `first`: nobody was here before.
 * - `again`: the same day as the last time.
 * - `next`: the day after the last time.
 * - `missed`: so many whole days without a visit lie between them.
 */
export type Seen =
  | { kind: "first" | "again" | "next"; visit: Visit }
  | { kind: "missed"; days: number; visit: Visit };
