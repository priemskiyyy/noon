"""Asks the questions of questions.rows.json again, for every version of the rules, and writes down the ones whose answer moved."""

import json
from concurrent.futures import ProcessPoolExecutor

from judge import Judge
from rules import NEWEST, VERSIONS, WORKSPACE, fetch, find_zone

QUESTIONS = WORKSPACE / "tools" / "oracle" / "questions.rows.json"
MOVED = WORKSPACE / "tools" / "oracle" / "moved.rows.json"
KINDS = ["day", "at", "next", "quiet"]


def answer(work: tuple[str, str]) -> dict[str, dict[int, object]]:
    """What one version says to every question about one zone, by the place of the question in the list."""
    version, zone = work
    judge = Judge(version)
    questions = json.loads(QUESTIONS.read_text())
    return {
        kind: {
            index: getattr(judge, kind)(*row[:-1])
            for index, row in enumerate(questions[kind])
            if row[0] == zone
        }
        for kind in KINDS
    }


def list_versions(zone: str) -> list[str]:
    """The versions in which the rules of this zone are others than in the version before."""
    files = [find_zone(version, zone).read_bytes() for version in VERSIONS]
    return [
        version
        for index, version in enumerate(VERSIONS)
        if index == 0 or files[index - 1] != files[index]
    ]


def list_changes(answers: list[tuple[str, object]]) -> list[list]:
    """Each answer with the first version that gives it."""
    return [
        [version, now]
        for index, (version, now) in enumerate(answers)
        if index == 0 or answers[index - 1][1] != now
    ]


def main() -> None:
    for version in VERSIONS:
        fetch(version)

    questions = json.loads(QUESTIONS.read_text())
    asked = {zone: list_versions(zone) for zone in questions["zones"]}
    works = [(version, zone) for zone, versions in asked.items() for version in versions]

    with ProcessPoolExecutor() as pool:
        answered = dict(zip(works, pool.map(answer, works)))

    moved = {}

    for kind in KINDS:
        moved[kind] = {}

        for index, row in enumerate(questions[kind]):
            zone = row[0]
            answers = [(version, answered[version, zone][kind][index]) for version in asked[zone]]

            # Another script wrote those answers, so the two check each other.
            if answers[-1][1] != row[-1]:
                raise SystemExit(f"{QUESTIONS.name} says {row}, and {NEWEST} says {answers[-1][1]}")

            changes = list_changes(answers)

            if len(changes) > 1:
                moved[kind][str(index)] = changes

    MOVED.write_text(json.dumps({"versions": VERSIONS, **moved}, separators=(",", ":")) + "\n")
    count = {kind: len(questions[kind]) for kind in KINDS}
    print(f"{NEWEST} agrees with {QUESTIONS.name} on {sum(count.values())} rows: {count}")
    print("depend on the version:", {kind: len(moved[kind]) for kind in KINDS})


if __name__ == "__main__":
    main()
