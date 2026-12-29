import { days, is, ms, noon } from "src/index";
import type {
  Clock,
  Day,
  Duration,
  Moment,
  Seen,
  Visit,
  Weekday,
} from "src/index";

declare const text: string;
declare const maybe: string | undefined;
declare const maybeWeekdays: Weekday[] | undefined;
declare const last: Visit | null;
declare const seen: Seen;

const berlin = noon("Europe/Berlin");

// What has to compile.
const fifteen: Duration = "0.25h";
const morning: Clock = "09:30";
const christmas: Day = "2026-12-25";
const friday: Weekday = "friday";
const moments: Moment[] = [new Date(), Date.now()];

ms("5s");
ms("1.5h");
ms("0ms");
ms(fifteen);
berlin.next("09:00");
berlin.next(morning);
berlin.next("23:59", { on: friday });
berlin.next("00:00", { on: ["monday", "friday"] });
berlin.at("2026-12-25", "09:00");
berlin.day(new Date());
berlin.day(Date.now());
moments.map(berlin.day);
berlin.visit(last);
berlin.visit(null);
noon().today();
noon(undefined, { now: () => 0 }).today();
noon("Europe/Berlin", { now: Date.now }).today();
days.add(christmas, 1);
days.between(berlin.today(), christmas);

if (is.clock(text)) {
  berlin.next(text);
}

if (is.day(text)) {
  days.add(text, 1);
}

if (is.duration(text)) {
  ms(text);
}

if (is.weekday(text)) {
  berlin.next("09:00", { on: text });
}

// A `string` that is no zone is still one that somebody can show.
if (!is.zone(text)) {
  text.trim();
}

if (is.zone(maybe)) {
  noon(maybe).today();
}

if (seen.kind === "missed") {
  seen.days.toFixed();
}

export const ending: Date | null = berlin.quiet({
  from: "22:00",
  until: "08:00",
});

export const kept: Visit = seen.visit;

// What must not.

// @ts-expect-error no unit
ms("5");

// @ts-expect-error no such unit
ms("1w");

// @ts-expect-error a number does not say its unit
ms(5000);

// @ts-expect-error any text is not checked
ms(text);

// @ts-expect-error two digits
berlin.next("9:00");

// @ts-expect-error no such hour
berlin.next("24:00");

// @ts-expect-error no such minute
berlin.next("09:60");

// @ts-expect-error no such weekday
berlin.next("09:00", { on: "mon" });

// @ts-expect-error one weekday of a list is wrong
berlin.next("09:00", { on: ["monday", "mittwoch"] });

// @ts-expect-error weekdays that may be missing would be every day
berlin.next("09:00", { on: maybeWeekdays });

// @ts-expect-error options without a weekday
berlin.next("09:00", {});

// @ts-expect-error it is on, not at
berlin.next("09:00", { at: "monday" });

// @ts-expect-error two digits
berlin.at("2026-1-05", "09:00");

// @ts-expect-error no such month
berlin.at("2026-13-05", "09:00");

// @ts-expect-error no such day in any month
berlin.at("2026-12-32", "09:00");

// @ts-expect-error day and time are not mixed up
berlin.at("09:00", "2026-12-25");

// @ts-expect-error it is until, not to
berlin.quiet({ from: "22:00", to: "08:00" });

// @ts-expect-error quiet hours have an end
berlin.quiet({ from: "22:00" });

// @ts-expect-error it may be null
berlin.quiet({ from: "22:00", until: "08:00" }).getTime();

// @ts-expect-error a last visit or null, never undefined
berlin.visit(undefined);

// @ts-expect-error the day alone is not enough, a flight would break the streak
berlin.visit({ day: "2026-12-24" });

// @ts-expect-error days are there only when some were missed
seen.days.toFixed();

// @ts-expect-error a moment is no day
days.add(new Date(), 1);

// @ts-expect-error the place is not a day
days.between("Europe/Berlin", "2026-12-25");

// @ts-expect-error a moment as text is not read
berlin.day("2026-12-25T09:00:00Z");

// @ts-expect-error a day is no moment, because it begins at another one everywhere
export const begin: Moment = christmas;

// @ts-expect-error a moment that may be missing
export const never: Moment = null;

// @ts-expect-error a person without a zone would get the time of the server
noon(maybe);

// @ts-expect-error a clock gives a number
noon("Europe/Berlin", { now: () => new Date() });

// @ts-expect-error the result of a check is no zone
noon(is.zone(text));

// @ts-expect-error nobody replaces a check for everybody else
is.weekday = () => true;
