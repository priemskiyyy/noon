---
title: What was checked
description: "What each check of Noon proves, what it does not, and what nobody has tried yet."
---

# What was checked

Noon agrees with Python on every change of the clocks from 1970 to 2037, in every zone. It ran in Node, in Chrome, in a Cloudflare Worker, on Android emulators and on two real phones, a Samsung Galaxy A14 and an iPhone 12 Pro. **Nobody has had it open on a real phone during a flight, and nobody has run it on another iOS than 18.3.**

## Python is the judge

No expected answer comes from Noon. `tools/oracle/judge.py` uses the time zones of Python and counts minute by minute: it goes forward until the wall shows the time that was asked for. That is slow, and it is so simple that one can read it. It knows nothing of how Noon does it.

- **73,000 questions** about 20 zones and 500 changes of the clocks between 2010 and 2027 are asked with every test run.
- **422,530 questions** are about all 18,065 changes of the clocks from 1970 to 2037, in all 345 zones that have rules of their own. They ask for the hours around each change, for the time that is skipped or repeated, for the weekdays there, and for quiet hours that begin or end there. `pnpm test:world` asks them again. Python needs five to ten minutes for its answers. Not one is different.

Two things are left out of the second list, because Python here counts minutes and Noon has another answer on purpose:

- Quiet hours that begin inside of an hour that comes twice, asked before it ends for the first time. [Noon gives the end in the morning](./quiet-hours.md#when-the-clocks-change). In the first list these are 3 of more than 11,000 rows, and the test allows these 3 and no more.
- Liberia until 1972, whose clocks were 44 minutes and 30 seconds behind. A test of its own has them.

**Every engine is judged by the rules that it has.** Python has the same version of the rules then, or the rows that depend on the version say which one they fit.

## What each check proves

| Check                      | Command                | Proves                                                                                                                                         | Does not prove                           |
| -------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Python, and the rules      | `pnpm test:coverage`   | The 73,000 questions, the promises of Noon as laws over random moments, and each message. Every line and every branch is reached               | What an engine does that is not here     |
| The same, somewhere else   | `pnpm test:zones`      | All of it on a machine in UTC, Berlin, St. John's, Cairo and Samoa                                                                             | A zone whose rules are not in the engine |
| Every change of the clocks | `pnpm test:world`      | The 422,530 questions. It is run by hand, and not in the CI                                                                                    | A change that a country has not made yet |
| A Worker and a browser     | `pnpm test:everywhere` | 5,000 questions in `workerd` and in Chrome, there with the browser in seven zones. With `BUN` set, also in Bun, which has the engine of Safari | Safari and Firefox                       |
| A phone                    | `examples/expo`        | The same 5,000 on the phone, and 12,000 more that compare it with itself                                                                       | See [below](#phones)                     |
| Mistakes on purpose        | `pnpm test:mutation`   | Each planted mistake makes a test fail, twice, and the test is green again without it                                                          | A mistake that nobody planted            |
| Types                      | `pnpm test:contracts`  | Each wrong use is refused with the message on record, on TypeScript 6 and 7                                                                    | An older one                             |
| No `any`                   | `pnpm test:any`        | None of the names, types and answers is `any`                                                                                                  |                                          |
| The packages, installed    | `pnpm test:package`    | They install, compile on both, run, are as small as they say, and a library that has Noon inside needs none                                    | A bundler other than tsdown              |
| This documentation         | `pnpm verify:snippets` | Every sample compiles, and each answer behind a line is what the line gives                                                                    | That the sentences around them are true  |

`attack` and `stress` are asked for Noon itself, too, and for code with the usual mistakes. The first has to find nothing, and the second each of them.

## Sizes

Minified and with gzip: 1.9 KB for everything, 0.4 KB for `ms` with `is.duration`, and 0.4 KB for `ms`. `pnpm test:package` measures it with tsdown, and fails when it grows. Everything means that each check is called by its name. Whoever hands on `is` as a whole gets 2.1 KB, measured once with 2,096 bytes.

## Phones

`examples/expo` asks its questions when it opens and shows a line for each kind. A line that begins with `NO` is a failure.

| Device                                 | Date       | What it showed                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android 14, an emulator in UTC         | 2026-12-26 | [No `NO`](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/android-14-utc.txt), also with `Intl` hidden, and with the rules of 2026b or an older one                                                                                                                                                                                                                 |
| Android 14, an emulator in St. John's  | 2026-12-25 | [No `NO`](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/android-14-st-johns.txt), when `noon()` still asked `Date` first                                                                                                                                                                                                                                          |
| Android 11, an emulator in Berlin      | 2026-12-25 | [No `NO`](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/android-11-berlin.txt), with rules of 2020 and 2021. [Before that](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/android-11-utc-before.txt) it did not know `Europe/Kyiv`, and since then Noon takes the older name                                                                |
| Android 14, open during two flights    | 2026-12-25 | [No `NO`](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/android-14-open-app.txt). [Before that](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/android-14-after-a-flight.txt) `noon()` stayed in the old zone, and since then it asks `Intl` first. [`Date` still stays there](./troubleshooting.md#after-a-flight-date-is-in-the-old-zone) |
| Samsung Galaxy A14, Android 15         | 2026-12-29 | [No `NO`](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/android-15-galaxy.txt), in Berlin, with the rules of 2026c, 2026d or 2026e                                                                                                                                                                                                                                |
| iPhone 12 Pro, iOS 18.3                | 2026-12-29 | [No `NO`](https://github.com/priemskiyyy/noon/blob/main/tests/everywhere/lines/ios-18-iphone.txt), in Berlin, with the rules of 2026f. The app had another bundle identifier, because of the signing                                                                                                                                                                                     |
| **A real phone, open during a flight** |            | **Nobody has tried**                                                                                                                                                                                                                                                                                                                                                                     |
| Another version of iOS                 |            | Nobody has tried                                                                                                                                                                                                                                                                                                                                                                         |
| iOS, a simulator                       |            | Nobody has tried. It needs a Mac                                                                                                                                                                                                                                                                                                                                                         |

All were release builds with Hermes. The Galaxy took 30 seconds for all of it, and the iPhone 3. Both were asked again on the same day, after `is` became a module. They gave the same lines, with 0 wrong. How long an emulator took says nothing: it had no hardware to help it.

## What we know, and leave

- **The rules come with the engine.** A country that changes them needs a new engine, and not a new Noon.
- **A device whose clock is wrong** tells a wrong day, and a visit in 2030 stays the last one until then.
- **Right after a flight to the east,** `visit` can forgive one day that was really missed. Nobody kept the hour of the last visit, and in doubt it counts for the person.
- **A day that a country left out counts as missed.** Samoa had no 30 December in 2011, and who came on the 29th and the 31st missed one.
- **Without `Intl` it is only as right as `Date`.** Then `noon()` stays in the old zone after a flight, until the app is started again. A Hermes from 2022 also takes the offset of today for every year, and gave the wrong day for a moment in 2023 in Almaty.
- **TypeScript lets `"2026-02-30"`, `"-5s"` and `"5 s"` through.** They are refused when it runs.
