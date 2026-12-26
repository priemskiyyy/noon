# The judge

Python says what is right, and never looks at Noon. It counts minute by minute, with the time zones of its own `zoneinfo`.

`questions.rows.json` has 73,000 questions and the answers of Python with the rules of 2026f. `write_questions.py` wrote it, and shares nothing with the other files here. An engine may have older rules, and then other answers are right there. So these files ask the same questions again, once for every version of the rules since 2020.

| File              | What                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| `judge.py`        | How Python answers. Everything else asks it                                                              |
| `rules.py`        | Every version of the rules, from the `tzdata` package on PyPI                                            |
| `write_moved.py`  | Writes `moved.rows.json`: the questions whose answer depends on the version, with the answer of each one |
| `write_sample.py` | Writes the rows for places without files: a phone, a Worker, a browser                                   |
| `write_news.py`   | Writes what `noon doctor` asks a machine: one change of each version that is still true                  |
| `write_world.py`  | Every zone and every change of the clocks from 1970 to 2037, for `pnpm test:world`. Not in Git: 90 MB    |

They need Python 3.11 or newer, `pip`, and a network the first time:

```sh
python3 tools/oracle/write_moved.py
python3 tools/oracle/write_sample.py
python3 tools/oracle/write_news.py
```

Run them when a country changes its clocks and `tzdata` has a new version. `write_moved.py` stops when it disagrees with `questions.rows.json`, which was written by another script.
