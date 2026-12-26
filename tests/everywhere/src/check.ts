import { days, is, noon } from "@priemskiyyy/noon";
import type { Clock } from "@priemskiyyy/noon";
import { answer } from "src/answer";
import { compare } from "src/compare";
import { findRules } from "src/findRules";
import { hideIntl } from "src/hideIntl";
import sample from "src/sample.rows.json";

const HOUR = 3_600_000;
const FOUR_YEARS = 4 * 365 * 24 * HOUR;

// Old names and new ones. A phone may report either.
const NAMES = [
  "Europe/Kyiv",
  "Europe/Kiev",
  "Asia/Kolkata",
  "Asia/Calcutta",
  "America/Argentina/Buenos_Aires",
  "Etc/UTC",
  "UTC",
];

const KINDS = ["day", "at", "next", "quiet"];

const CLOCKS: Clock[] = ["00:00", "02:30", "09:00"];

/** After a flight, React Native keeps the offset that the app was started with, and `Intl` follows the phone. */
const isInOneZone = (now: number, here: string) => {
  const { hour, minute } = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: here,
      hourCycle: "h23",
      hour: "numeric",
      minute: "numeric",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, Number.parseInt(value, 10)]),
  );

  const date = new Date(now);

  return date.getHours() === hour && date.getMinutes() === minute;
};

const isKnown = (zone: string) => {
  if (is.zone(zone)) {
    return "known";
  }

  return "not known";
};

/** One line for each check. A line that starts with NO is a failure. */
export const check = (now: number) => {
  const here = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Every five hours, so that it comes by each hour of a day.
  const moments = Array.from(
    { length: Math.floor(FOUR_YEARS / (5 * HOUR)) },
    (_, index) => now - FOUR_YEARS / 2 + index * 5 * HOUR,
  );

  // A phone is slow.
  const seldom = moments.filter((_, index) => index % 5 === 0);

  const oracle = KINDS.map((kind) =>
    compare(
      `${kind}, as Python counts it`,
      sample.same.flatMap(([question = "", right = ""]) => {
        if (!question.startsWith(`${kind} `)) {
          return [];
        }

        return [{ asked: question, right, answer: () => answer(question) }];
      }),
    ),
  );

  // Noon asks `Date` where there is no `Intl`. Python has nothing to say about this device, so the name of its zone is the judge.
  const listWithoutIntl = () => {
    if (!isInOneZone(now, here)) {
      return [
        "    Date is in another zone than Intl, so nobody asked for this device without Intl. Start the app again, and this check with it",
      ];
    }

    return [
      compare(
        "today on this device without Intl",
        moments.map((moment) => ({
          asked: `${moment}`,
          right: noon(here, { now: () => moment }).today(),
          answer: () =>
            hideIntl(() => noon(undefined, { now: () => moment }).today()),
        })),
      ),
      ...CLOCKS.map((clock) =>
        compare(
          `the next ${clock} on this device without Intl`,
          seldom.map((moment) => ({
            asked: `${moment}`,
            right: noon(here, { now: () => moment })
              .next(clock)
              .toISOString(),
            answer: () =>
              hideIntl(() =>
                noon(undefined, { now: () => moment })
                  .next(clock)
                  .toISOString(),
              ),
          })),
        ),
      ),
    ];
  };

  const thisDevice = [
    compare(
      "today on this device",
      seldom.map((moment) => ({
        asked: `${moment}`,
        right: noon(here, { now: () => moment }).today(),
        answer: () => noon(undefined, { now: () => moment }).today(),
      })),
    ),
    compare(
      "a visit on this device",
      seldom.map((moment) => ({
        asked: `${moment}`,
        right: noon(here, { now: () => moment }).today(),
        answer: () =>
          noon(undefined, { now: () => moment }).visit(null).visit.day,
      })),
    ),
    ...CLOCKS.map((clock) =>
      compare(
        `the next ${clock} on this device`,
        seldom.map((moment) => ({
          asked: `${moment}`,
          right: noon(here, { now: () => moment })
            .next(clock)
            .toISOString(),
          answer: () =>
            noon(undefined, { now: () => moment })
              .next(clock)
              .toISOString(),
        })),
      ),
    ),
  ];

  return [
    `    this device is in ${here}, and has ${"process" in globalThis ? "a" : "no"} process`,
    ...oracle,
    findRules(),
    ...thisDevice,
    ...listWithoutIntl(),
    compare(
      "names of zones",
      [...NAMES, here].map((zone) => ({
        asked: zone,
        right: "known",
        answer: () => isKnown(zone),
      })),
    ),
    compare("weekdays", [
      {
        asked: "2026-12-25",
        right: "friday",
        answer: () => days.weekday("2026-12-25"),
      },
      {
        asked: "1000-01-01",
        right: "wednesday",
        answer: () => days.weekday("1000-01-01"),
      },
    ]),
    `    "europe/berlin" in small letters is ${isKnown("europe/berlin")}`,
  ];
};
