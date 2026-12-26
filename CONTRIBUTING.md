# Contributing

Use Node 22.18, 24.11 or 26 and the pnpm version in `package.json`. Run `pnpm install --frozen-lockfile`, then `pnpm check` before you submit a change, and read its output.

`pnpm check` is everything that the CI runs. `pnpm test:world` asks about every change of the clocks since 1970 and takes ten minutes, so run it yourself after a change in `packages/core/src/utils`. [What was checked](docs/verification.md#what-each-check-proves) says what each command proves.

**Python is the judge, and never Noon.** An expected answer in `tools/oracle` comes from Python, which counts minute by minute. Nobody writes one down from what Noon says.

A new check is seen failing once, with a planted bug in `scripts/mutants.mjs`.

## On a real phone

This is the one check that no machine does for us. With the phone on a cable:

```sh
pnpm build
cd examples/expo
pnpm ios --device --configuration Release # needs a Mac with Xcode
pnpm android --device --variant release
```

The app counts for a moment and shows its lines. Share them, and put them into `tests/everywhere/lines`, with a row in [What was checked](docs/verification.md#phones). A line that begins with `NO` is a bug in Noon or in the engine, and nothing is published before we know which.

**Then once more after a flight.** Leave the app open, set another time zone in the settings of the phone, come back and press "Count again". No line may begin with `NO`, and on Android one says that `Date` is in another zone than `Intl`. Nobody knows yet what iOS does.
