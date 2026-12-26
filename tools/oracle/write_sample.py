"""Takes a small part of the oracle for places without files: a phone, a Worker, a browser.

A phone has the rules of the day on which it was last updated. So most rows are ones that every version answers alike, and the
others say which version the phone has.
"""

import json
import random

from rules import VERSIONS, WORKSPACE

QUESTIONS = WORKSPACE / "tools" / "oracle" / "questions.rows.json"
MOVED = WORKSPACE / "tools" / "oracle" / "moved.rows.json"
SAMPLE = WORKSPACE / "tests" / "everywhere" / "src" / "sample.rows.json"

WANTED = {"day": 1_000, "at": 2_000, "next": 1_000, "quiet": 1_000}
# For each version that changed something.
MOVED_WANTED = 25

# The nights on which Noon and Python differ. packages/core/src/laws/oracle.test.ts says why.
KNOWN = {1540687680000, 1793506860000, 1434245340000}


def ask(kind: str, row: list) -> str:
    return " ".join([kind, *map(str, row[:-1])])


def main() -> None:
    random.seed(5)
    questions = json.loads(QUESTIONS.read_text())
    moved = json.loads(MOVED.read_text())

    same = [
        [ask(kind, questions[kind][index]), str(questions[kind][index][-1])]
        for kind, count in WANTED.items()
        for index in random.sample(
            [
                index
                for index, row in enumerate(questions[kind])
                if str(index) not in moved[kind]
                and not (kind == "quiet" and row[1] in KNOWN)
            ],
            count,
        )
    ]

    # By the versions between which the answer changes.
    changed: dict[tuple, list] = {}

    for kind in WANTED:
        for index, answers in moved[kind].items():
            row = questions[kind][int(index)]

            if kind == "quiet" and row[1] in KNOWN:
                continue

            changes = tuple(version for version, _ in answers)
            question = {
                "question": ask(kind, row),
                "answers": [[version, str(answer)] for version, answer in answers],
            }
            changed.setdefault(changes, []).append(question)

    picked = [
        question
        for rows in changed.values()
        for question in random.sample(rows, min(MOVED_WANTED, len(rows)))
    ]

    sample = {"versions": VERSIONS, "same": same, "moved": picked}
    SAMPLE.write_text(json.dumps(sample, separators=(",", ":")) + "\n")
    print(f"{len(same)} rows that are always the same, and {len(picked)} that say the version")


if __name__ == "__main__":
    main()
