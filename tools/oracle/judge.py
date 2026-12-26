"""What is right, counted minute by minute. It knows nothing of Noon, and nothing of how Noon does it."""

from datetime import date, datetime, timedelta, timezone
from functools import lru_cache

from rules import open_zone

EPOCH = datetime(1970, 1, 1, tzinfo=timezone.utc)
MINUTE = 60_000
DAY = 1_440
WEEK = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")


def read_clock(clock: str) -> int:
    hour, minute = clock.split(":")
    return int(hour) * 60 + int(minute)


class Judge:
    """One version of the rules."""

    def __init__(self, version: str) -> None:
        self.version = version
        self.zone = lru_cache(maxsize=None)(lambda name: open_zone(version, name))
        self.walls_of_day = lru_cache(maxsize=24)(self.walls_of_day)

    def wall(self, name: str, minute: int) -> datetime:
        """What the clock on the wall shows, so many minutes after 1970."""
        moment = EPOCH + timedelta(minutes=minute)
        return moment.astimezone(self.zone(name)).replace(tzinfo=None)

    def walls_of_day(self, name: str, day: int) -> list[datetime]:
        """The wall at every minute of a day in UTC."""
        return [self.wall(name, day * DAY + index) for index in range(DAY)]

    def wall_at(self, name: str, minute: int) -> datetime:
        return self.walls_of_day(name, minute // DAY)[minute % DAY]

    def day(self, name: str, moment: int) -> str:
        local = (EPOCH + timedelta(milliseconds=moment)).astimezone(self.zone(name))
        return local.strftime("%Y-%m-%d")

    def at(self, name: str, day: str, clock: str) -> int:
        """The first moment at which the wall shows this time of this day, or later."""
        wanted = datetime.fromisoformat(f"{day}T{clock}")
        # No place is more than a day away from UTC, and two are enough also where the clocks change.
        minute = ((wanted - datetime(1970, 1, 1)).days - 2) * DAY

        while self.wall_at(name, minute) < wanted:
            minute += 1

        return minute * MINUTE

    def next(self, name: str, now: int, clock: str) -> int:
        """The first of these moments that is after now."""
        today = date.fromisoformat(self.day(name, now))
        moments = [
            self.at(name, (today + timedelta(days=ahead)).isoformat(), clock)
            for ahead in range(-3, 5)
        ]
        return min(moment for moment in moments if moment > now)

    def next_on(self, name: str, now: int, clock: str, on: str) -> int:
        """The same, on the days with this weekday only."""
        today = date.fromisoformat(self.day(name, now))
        days = [today + timedelta(days=ahead) for ahead in range(-3, 12)]
        moments = [
            self.at(name, each.isoformat(), clock)
            for each in days
            if WEEK[each.weekday()] == on
        ]
        return min(moment for moment in moments if moment > now)

    def quiet(self, name: str, now: int, start: str, until: str) -> int | None:
        """The first minute that is not quiet any more, or None when it is not quiet now."""
        first, end = read_clock(start), read_clock(until)

        def is_quiet(minute: int) -> bool:
            wall = self.wall_at(name, minute)
            time = wall.hour * 60 + wall.minute
            if first <= end:
                return first <= time < end
            return time >= first or time < end

        minute = now // MINUTE

        if not is_quiet(minute):
            return None

        while is_quiet(minute):
            minute += 1

        return minute * MINUTE
