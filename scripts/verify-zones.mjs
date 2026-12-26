import { spawnSync } from "node:child_process";
import path from "node:path";
import { workspace } from "./packages.mjs";

// Runs the tests on a machine that believes it is somewhere else. Half an hour off, a change at midnight, and thirteen hours ahead have each found something that a machine in UTC does not see.
const ZONES = [
  "UTC",
  "Europe/Berlin",
  "America/St_Johns",
  "Africa/Cairo",
  "Pacific/Apia",
];

const failed = [];

for (const zone of ZONES) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [path.join(workspace, "node_modules/vitest/vitest.mjs"), "run"],
    {
      cwd: workspace,
      env: { ...process.env, CI: "true", TZ: zone },
      encoding: "utf8",
    },
  );

  if (status === 0) {
    const [count = "nothing"] = stdout.match(/\d+ passed \(\d+\)\n/gu) ?? [];

    console.log(`${zone}: ${count.trim()}`);
  } else {
    failed.push(zone);
    console.error(`${zone}:\n${stdout}\n${stderr}`);
  }
}

if (failed.length > 0) {
  console.error(`The tests fail in ${failed.join(", ")}.`);
  process.exit(1);
}

console.log(`The tests pass on a machine in ${ZONES.length} zones.`);
