import { createTraveller } from "src/testing/createTraveller";
import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";
import type { Traveller } from "src/types/Traveller";

const live = (
  situation: string,
  start: { zone: string; day: Day; clock: Clock },
  moves: ((traveller: Traveller) => void)[],
) => {
  const traveller = createTraveller(start);

  const stay = () => ({
    zone: traveller.zone(),
    now: new Date(traveller.now()),
  });

  return {
    situation,
    stays: [
      stay(),
      ...moves.map((move) => {
        move(traveller);

        return stay();
      }),
    ],
  };
};

/** At this time of the next day, where every visit was at the same time. */
const until =
  (clock: Clock) =>
  ({ waitUntil }: Traveller) =>
    waitUntil(clock);

/** The lives that break a streak which was counted in hours, in UTC, or with the day alone. */
export const createLives = () => [
  // Midnight in UTC lies between the two.
  live(
    "on two visits in one morning",
    { zone: "Asia/Tokyo", day: "2026-06-01", clock: "08:00" },
    [({ wait }) => wait("2h")],
  ),
  live(
    "on a visit before midnight and one after it",
    { zone: "Europe/Berlin", day: "2026-06-01", clock: "23:50" },
    [({ wait }) => wait("20m")],
  ),
  // Only 34 hours.
  live(
    "on a whole day without a visit",
    { zone: "Europe/Berlin", day: "2026-06-01", clock: "23:00" },
    [until("23:00"), ({ wait }) => wait("34h")],
  ),
  live(
    "on a night when the clocks go forward",
    { zone: "Europe/Berlin", day: "2026-03-27", clock: "23:30" },
    [until("23:30"), until("23:30"), until("23:30")],
  ),
  live(
    "on a night when the clocks go back",
    { zone: "Europe/Berlin", day: "2026-10-23", clock: "00:15" },
    [until("00:15"), until("00:15"), until("00:15")],
  ),
  live(
    "on a flight to the east",
    { zone: "America/Los_Angeles", day: "2026-06-01", clock: "23:00" },
    [until("23:00"), until("23:00"), ({ fly }) => fly("Asia/Tokyo", "12h")],
  ),
  live(
    "on a flight to the west",
    { zone: "Asia/Tokyo", day: "2026-06-01", clock: "00:30" },
    [
      until("00:30"),
      until("00:30"),
      ({ fly }) => fly("America/Los_Angeles", "10h"),
      // The day that they had in Tokyo already.
      until("09:00"),
    ],
  ),
  // It is the same day there, so the count stays, and the zone does not.
  live(
    "on a flight there and back",
    { zone: "Asia/Tokyo", day: "2026-06-01", clock: "08:00" },
    [
      until("08:00"),
      until("08:00"),
      ({ fly }) => fly("America/Los_Angeles", "31h"),
      ({ fly }) => fly("Asia/Tokyo", "15h"),
    ],
  ),
  // The zone changes, and nothing else does.
  live(
    "on a morning at the border of a zone",
    { zone: "America/New_York", day: "2026-06-01", clock: "09:00" },
    [
      ({ fly }) => fly("America/Chicago", "10m"),
      ({ fly }) => fly("America/New_York", "10m"),
    ],
  ),
  // The evening and the morning after it are one day in Tokyo, and then a day is really missed.
  live(
    "on the days after a move",
    { zone: "Asia/Tokyo", day: "2026-06-01", clock: "08:00" },
    [
      until("08:00"),
      ({ fly }) => fly("America/Los_Angeles", "12h"),
      until("20:00"),
      until("06:00"),
      ({ wait }) => wait("2d"),
    ],
  ),
];
