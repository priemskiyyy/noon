"""Every version of the time zone rules since 2020, from the tzdata package on PyPI."""

import subprocess
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

WORKSPACE = Path(__file__).resolve().parents[2]
KEPT = WORKSPACE / ".artifacts" / "tzdata"

# How many there were in each year. The first one is a, the second one is b.
RELEASES = {2020: 5, 2021: 5, 2022: 7, 2023: 4, 2024: 2, 2025: 3, 2026: 6}

VERSIONS = [
    f"{year}{'abcdefghij'[index]}"
    for year, count in RELEASES.items()
    for index in range(count)
]
NEWEST = VERSIONS[-1]


def fetch(version: str) -> Path:
    """The folder with the compiled zones of one version, downloaded once."""
    folder = KEPT / version
    zones = folder / "tzdata" / "zoneinfo"

    if not zones.exists():
        release = f"{version[:4]}.{'abcdefghij'.index(version[4]) + 1}"
        subprocess.run(
            [sys.executable, "-m", "pip", "install", "--quiet", "--no-deps",
             "--disable-pip-version-check", "--root-user-action=ignore",
             "--target", str(folder), f"tzdata=={release}"],
            check=True,
        )

    written = (folder / "tzdata" / "__init__.py").read_text()

    if f'"{version}"' not in written:
        raise SystemExit(f"{folder} does not hold {version}: {written}")

    return zones


# The same place, under the name that it had before.
OLDER_NAMES = {"Europe/Kyiv": "Europe/Kiev"}


def find_zone(version: str, name: str) -> Path:
    zones = KEPT / version / "tzdata" / "zoneinfo"
    file = zones / name

    if file.exists():
        return file

    return zones / OLDER_NAMES[name]


def open_zone(version: str, name: str) -> ZoneInfo:
    with find_zone(version, name).open("rb") as opened:
        return ZoneInfo.from_file(opened, key=name)
