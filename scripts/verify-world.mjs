import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { workspace } from "./packages.mjs";

// Every change of the clocks from 1970 to 2037 in every zone, with the answers of Python around it. Both have the same version of the rules, so nothing may differ.
//
// It is no part of `pnpm check`, as Python takes minutes. Run it after a change in `findMoments`, `next` or `quiet`, and with a new Node.

const { noon } = await import(
  pathToFileURL(path.join(workspace, "packages/core/dist/index.js"))
);

const { tz } = process.versions;
const file = path.join(workspace, ".artifacts", `world-${tz}.json`);

if (!existsSync(file)) {
  console.log(`Python counts ${tz} minute by minute. That takes a while.`);
  execFileSync("python3", ["tools/oracle/write_world.py", tz, file], {
    cwd: workspace,
    stdio: "inherit",
  });
}

const ASK = {
  day: (zone, now) => noon(zone).day(now),
  at: (zone, day, clock) => noon(zone).at(day, clock).getTime(),
  next: (zone, now, clock) =>
    noon(zone, { now: () => now })
      .next(clock)
      .getTime(),
  next_on: (zone, now, clock, on) =>
    noon(zone, { now: () => now })
      .next(clock, { on })
      .getTime(),
  quiet: (zone, now, from, until) =>
    noon(zone, { now: () => now })
      .quiet({ from, until })
      ?.getTime() ?? null,
};

const { zones, changes, rows } = JSON.parse(readFileSync(file, "utf8"));

const wrong = rows.flatMap(([kind, ...row]) => {
  const answer = ASK[kind](...row.slice(0, -1));

  if (answer === row.at(-1)) {
    return [];
  }

  return [`${kind} ${row.join(" ")}, and Noon says ${answer}`];
});

assert(rows.length > 100_000, `Only ${rows.length} rows`);
assert.equal(
  wrong.length,
  0,
  `${wrong.length} are wrong:\n${wrong.slice(0, 20).join("\n")}`,
);
console.log(
  `${changes} changes of the clocks in ${zones} zones, with the rules of ${tz}: ${rows.length} asked, 0 wrong`,
);
