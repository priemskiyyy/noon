import { execFile } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { availableParallelism } from "node:os";
import path from "node:path";
import { stripVTControlCharacters } from "node:util";
import { listMovedBugs } from "./listMovedBugs.mjs";
import { mutants } from "./mutants.mjs";
import { packages, workspace } from "./packages.mjs";

// Plants one bug at a time and asks the tests whether they notice. Works on copies, so a run that is killed leaves no bug in the checkout.
//
// A test that fails now and then would notice every bug. So whoever notices one has to do it twice, and has to be green again without it.
//
//   pnpm test:mutation            all of them
//   pnpm test:mutation weekday    those with "weekday" in their name

const [wanted = ""] = process.argv.slice(2);
// One for each run, or the second would delete what the first one works in.
const folder = path.join(workspace, ".artifacts", `mutation-${process.pid}`);
// Which test noticed a bug the last time. It is only asked first, and has to notice it again. When it does not, all of them run, which takes many times as long.
const memory = path.join(workspace, "scripts/noticed.json");

const noticed = existsSync(memory)
  ? JSON.parse(readFileSync(memory, "utf8"))
  : {};

// A law that notices a bug has to meet the same random lives when it is asked again. Every run has other ones.
const { NOON_SEED = `${Date.now() % 1_000_000}` } = process.env;

// Whatever takes longer says nothing about the bug.
const LONGEST = 60_000;

const createCopy = (name) => {
  const copy = path.join(folder, name);

  mkdirSync(copy, { recursive: true });

  for (const entry of ["package.json", "vitest.config.ts", "tsconfig.json"]) {
    cpSync(path.join(workspace, entry), path.join(copy, entry));
  }

  for (const entry of ["scripts", "tools/oracle"]) {
    cpSync(path.join(workspace, entry), path.join(copy, entry), {
      recursive: true,
    });
  }

  cpSync(path.join(workspace, "packages"), path.join(copy, "packages"), {
    recursive: true,
    filter: (source) => !/\/(?:node_modules|dist)$/.test(source),
  });

  // pnpm gives every package its own.
  for (const place of [".", ...packages.map(({ directory }) => directory)]) {
    const installed = path.join(workspace, place, "node_modules");

    if (existsSync(installed)) {
      symlinkSync(installed, path.join(copy, place, "node_modules"));
    }
  }

  return copy;
};

/** Runs one test again. When its name finds none, that is "missed", and never "noticed". */
const createFilter = (by) => {
  const [file, ...names] = by.split(" > ");

  const words = names.map((name) =>
    name.replace(/[$()*+.?[\\\]^{|}]/g, "\\$&"),
  );

  // Vitest joins a group and its tests with a space, and a name may have a ">" of its own.
  return [file, "--testNamePattern", `^${words.join(" (?:> )?")}$`];
};

const runVitest = (copy, options) =>
  new Promise((resolve) => {
    execFile(
      process.execPath,
      [
        path.join(workspace, "node_modules/vitest/vitest.mjs"),
        "run",
        "--root",
        copy,
        ...options,
      ],
      {
        cwd: copy,
        timeout: LONGEST,
        // Half an hour off and west of UTC, so that no mistake about this device looks right by chance.
        env: { ...process.env, CI: "true", TZ: "America/St_Johns", NOON_SEED },
      },
      (error, stdout, stderr) => {
        const output = stripVTControlCharacters(`${stdout}\n${stderr}`);
        const [, by = ""] = output.match(/^ FAIL {1,9}(\S.*)$/m) ?? [];

        if (error === null) {
          resolve({ status: "missed" });
        } else if (error.killed) {
          resolve({ status: "endless", output });
        } else if (by.includes(" > ") && /Tests +\d+ failed/.test(output)) {
          resolve({ status: "noticed", by, output });
        } else {
          // A bug that only breaks the build proves nothing about the tests.
          resolve({ status: "broken", output });
        }
      },
    );
  });

/** Nothing runs differently because of a type, so the contracts are asked. */
const runContracts = (copy) =>
  new Promise((resolve) => {
    execFile(
      process.execPath,
      ["scripts/verify-contracts.mjs"],
      { cwd: copy, timeout: LONGEST },
      (error, stdout, stderr) => {
        if (error === null) {
          resolve({ status: "missed" });
        } else if (
          stderr.startsWith("src/contracts/") ||
          // Still refused, and with other words than those on record.
          stderr.startsWith("packages/core/contracts.messages.txt")
        ) {
          resolve({ status: "noticed", by: stderr.split("\n")[0] });
        } else {
          resolve({ status: "broken", output: stderr });
        }
      },
    );
  });

/** Stops at the first one that fails. When two fail at the same moment, Vitest names neither, and then all of them have to run. */
const runTests = async (copy, filter = []) => {
  const quick = await runVitest(copy, ["--bail=1", ...filter]);

  if (quick.status !== "broken") {
    return quick;
  }

  return runVitest(copy, filter);
};

const findWhoNotices = async (copy, { name, by = noticed[name] }) => {
  if (by !== undefined) {
    const answer = await runTests(copy, createFilter(by));

    if (answer.status === "noticed") {
      return answer;
    }
  }

  return runTests(copy);
};

const plant = async (copy, mutant) => {
  const { file, before, after, isAboutTypes, imports = "" } = mutant;
  const target = path.join(copy, file);
  const original = readFileSync(target, "utf8");

  writeFileSync(target, imports + original.replace(before, () => after));

  let answer;
  let again;

  try {
    if (isAboutTypes === true) {
      return await runContracts(copy);
    }

    answer = await findWhoNotices(copy, mutant);

    if (answer.status !== "noticed") {
      return answer;
    }

    again = await runTests(copy, createFilter(answer.by));
  } finally {
    writeFileSync(target, original);
  }

  const without = await runTests(copy, createFilter(answer.by));

  if (again.status !== "noticed" || without.status !== "missed") {
    return { ...answer, status: "unclear" };
  }

  return answer;
};

// Asked first, because the rest takes minutes.
const moved = listMovedBugs();

if (moved.length > 0) {
  console.error(moved.join("\n"));
  process.exit(1);
}

rmSync(folder, { recursive: true, force: true });

const queue = mutants.filter(({ name }) => name.includes(wanted));
const total = queue.length;
const failures = [];

const note = ({ name, file, isAboutTypes }, { status, by, output = "" }) => {
  if (status !== "noticed") {
    failures.push(
      `${status}  ${name} (${file}, NOON_SEED=${NOON_SEED})\n${output}`,
    );

    return;
  }

  // The contracts are always asked about these.
  if (isAboutTypes !== true) {
    noticed[name] = by;
  }

  console.log(`noticed  ${name}\n         by ${by}`);
};

const work = async (_, index) => {
  const copy = createCopy(`${index}`);

  // Every one is noticed by tests that fail anyway.
  for (const run of [runTests, runContracts]) {
    const { status, by, output = by } = await run(copy);

    if (status !== "missed") {
      failures.push(`Something fails without any bug:\n${output}`);

      return;
    }
  }

  for (;;) {
    const mutant = queue.shift();

    if (mutant === undefined) {
      return;
    }

    const answer = await plant(copy, mutant);

    note(mutant, answer);
  }
};

await Promise.all(
  Array.from(
    { length: Math.min(total, Math.max(1, availableParallelism() - 1), 6) },
    work,
  ),
);
rmSync(folder, { recursive: true, force: true });
writeFileSync(memory, `${JSON.stringify(noticed, null, 2)}\n`);

if (failures.length > 0 || total === 0) {
  console.error(failures.join("\n") || `No bug is named "${wanted}".`);
  process.exit(1);
}

console.log(`${total} planted bugs, all of them noticed.`);
