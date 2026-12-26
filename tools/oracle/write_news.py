"""What each version of the rules changed for today and the years to come, for `noon doctor`.

    python3 tools/oracle/write_news.py && npx prettier --write packages/cli

One zone for each version, with a moment at which its wall shows something else since then.
"""

import json
from datetime import datetime, timedelta, timezone

from judge import Judge
from rules import KEPT, NEWEST, VERSIONS, WORKSPACE, fetch, find_zone, open_zone

FILE = WORKSPACE / "packages" / "cli" / "src" / "utils" / "NEWS.ts"
HEAD = """import type { News } from "src/types/News";

/** Written by `tools/oracle/write_news.py`, which asks Python. The newest version comes last. */
export const NEWS: News[] = """
FIRST = datetime(2026, 1, 1, tzinfo=timezone.utc)
YEARS = 3 * 365
# Some versions moved a change by an hour and nothing else, so every half hour comes after the round ones.
HOURS = [
    *(FIRST + timedelta(hours=6 * step) for step in range(4 * YEARS)),
    *(FIRST + timedelta(minutes=30 * step) for step in range(48 * YEARS)),
]


def list_zones(version):
    names = (KEPT / version / "tzdata" / "zones").read_text().split()
    # The big ones first, as somebody may know them.
    return [name for name in names if "/" in name and not name.startswith("Etc/")]


def show(moment, zone):
    return moment.astimezone(zone).strftime("%Y-%m-%d %H:%M")


def is_once(moment, zone):
    """Whether the wall shows this only at one moment, so that nobody can mean another one."""
    wall = moment.astimezone(zone).replace(tzinfo=None)

    return all(
        wall.replace(tzinfo=zone, fold=fold).astimezone(timezone.utc) == moment
        for fold in (0, 1)
    )


def find_news(before, version):
    for name in list_zones(before):
        files = [find_zone(each, name).read_bytes() for each in (before, version)]

        if files[0] == files[1]:
            continue

        old, new, newest = (open_zone(each, name) for each in (before, version, NEWEST))

        for moment in HOURS:
            shown = show(moment, new)

            # A later version may have taken it back.
            if show(moment, old) == shown or show(moment, newest) != shown:
                continue

            day, clock = shown.split()

            # The old rules may skip this time, and end at the same moment by accident.
            if Judge(before).at(name, day, clock) == moment.timestamp() * 1000:
                continue

            if is_once(moment, newest):
                iso = moment.strftime("%Y-%m-%dT%H:%M:%S.000Z")
                return {
                    "version": version,
                    "zone": name,
                    "day": day,
                    "clock": clock,
                    "moment": iso,
                }

    return None


for each in VERSIONS:
    fetch(each)

news = [
    found
    for before, version in zip(VERSIONS, VERSIONS[1:])
    if (found := find_news(before, version)) is not None
]

FILE.parent.mkdir(parents=True, exist_ok=True)
FILE.write_text(f"{HEAD}{json.dumps(news, indent=2)};\n")
print(f"{len(news)} versions changed something from 2026 to 2028.")
