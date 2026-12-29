# Changelog

## @priemskiyyy/noon 0.1.1 - 2026-12-30

- New: the type `Moment`, a `Date` or milliseconds. It is what `day` takes, and a library can take the same.
- Whoever uses one check ships only this one, and no longer all five. `is.duration` alone is 0.3 KB and was 0.8 KB, with Rolldown and with Rollup. esbuild cannot take `is` apart, and there it is 0.1 KB more than before. See [inside a library](docs/libraries.md).
- `is` is a module now and no object. You call it as before, but `is.zone = () => true` is refused now. In a test, give a zone that exists.
- [The recipe for a library](docs/libraries.md#how-it-is-set-up) takes the license of Noon along. If you bundle Noon already, add that line to your build: MIT asks for the license in every copy.
- It ran on two real phones, a Samsung Galaxy A14 and an iPhone 12 Pro, without a wrong answer. See [what was checked](docs/verification.md#phones).

## @priemskiyyy/noon-cli 0.1.1 - 2026-12-30

- Nothing changes in what it does. It has the version of the others.

## @priemskiyyy/noon 0.1.0 - 2026-12-28

The first version.

- `noon(zone)`: `today`, `day`, `at`, `next`, `quiet` and `visit`.
- `days`, `is` and `ms`, and the types `Clock`, `Day`, `Duration`, `Place`, `Seen`, `Visit` and `Weekday`.
- `/testing`: `attack`, `stress`, `nights` and `createTraveller`.

## @priemskiyyy/noon-cli 0.1.0 - 2026-12-28

The first version of the `noon` command: `attack`, `stress`, `nights`, `at` and `doctor`.
