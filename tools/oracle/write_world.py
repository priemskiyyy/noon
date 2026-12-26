"""Every change of the clocks from 1970 to 2037, in every zone, with the answers around it.

    python3 tools/oracle/write_world.py 2026f out.json

`scripts/verify-world.mjs` calls it with the version that this Node has, so that both have the same rules.
"""

import json
import sys
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime, timedelta, timezone

from judge import EPOCH, WEEK, Judge
from rules import KEPT, fetch, find_zone, open_zone

STEP = 1_440
FIRST = STEP
LAST = (datetime(2037, 12, 1, tzinfo=timezone.utc) - EPOCH).days * STEP
HOUR = 60

# Until 1972 its clocks were 44 minutes and 30 seconds behind, and this judge counts in minutes. The tests have a row for it.
SECONDS = {"Africa/Monrovia": (datetime(1972, 2, 1, tzinfo=timezone.utc) - EPOCH).days * STEP}


def list_changes(judge: Judge, name: str) -> list[int]:
    """The minutes at which the clocks of this zone change."""
    zone = open_zone(judge.version, name)

    def offset(minute: int) -> timedelta:
        return (EPOCH + timedelta(minutes=minute)).astimezone(zone).utcoffset()

    found = []
    early = max(FIRST, SECONDS.get(name, 0))

    while early < LAST:
        late = early + STEP

        if offset(early) != offset(late):
            low, high = early, late

            while high - low > 1:
                middle = (low + high) // 2
                low, high = (middle, high) if offset(middle) == offset(low) else (low, middle)

            found.append(high)

        early = late

    return found


def ask(judge: Judge, name: str, change: int) -> list[list]:
    """What there is to ask around one change."""
    before, after = judge.wall(name, change - 1) + timedelta(minutes=1), judge.wall(name, change)
    start, end = sorted((before, after))
    middle = start + (end - start) / 2
    clocks = [f"{each:%H:%M}" for each in (start, middle, end)]
    days = sorted({f"{each:%Y-%m-%d}" for each in (start, middle, end)})
    moments = [minute * 60_000 for minute in (change - 6 * HOUR, change - 1, change, change + HOUR)]

    rows = [["day", name, now] for now in moments]
    rows += [["at", name, day, clock] for day in days for clock in clocks]
    rows += [["next", name, now, clock] for now in moments[:3] for clock in clocks[1:]]
    rows += [["quiet", name, now, "22:00", clocks[1]] for now in moments]
    rows += [["quiet", name, now, clocks[1], "08:00"] for now in (moments[0], moments[2], moments[3])]

    # On the weekdays that the wall shows around the change, which are two where it is at midnight.
    weekdays = sorted({WEEK[each.weekday()] for each in (start, end)})
    rows += [["next_on", name, now, clocks[1], on] for now in moments[1:3] for on in weekdays]

    # Quiet through the change, until shortly after the wall goes on. Where the clocks go back over midnight, that is on the day before.
    soon = f"{start + timedelta(minutes=30):%H:%M}"
    rows += [["quiet", name, moments[1], "00:00", soon]]

    return [[*row, getattr(judge, row[0])(*row[1:])] for row in rows]


def answer(work: tuple[str, str]) -> tuple[int, list[list]]:
    version, name = work
    judge = Judge(version)
    changes = list_changes(judge, name)
    return len(changes), [row for change in changes for row in ask(judge, name, change)]


def main() -> None:
    version, file = sys.argv[1:]
    fetch(version)
    names = (KEPT / version / "tzdata" / "zones").read_text().split()
    # The same rules under two names are one zone.
    places = {find_zone(version, name).read_bytes(): name for name in reversed(names)}

    with ProcessPoolExecutor() as pool:
        answered = list(pool.map(answer, [(version, name) for name in places.values()], chunksize=4))

    rows = [row for _, found in answered for row in found]

    with open(file, "w") as written:
        json.dump(
            {"zones": len(places), "changes": sum(count for count, _ in answered), "rows": rows},
            written,
            separators=(",", ":"),
        )


if __name__ == "__main__":
    main()
