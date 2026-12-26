#!/usr/bin/env node
/* v8 ignore file -- this is the process itself, which no test can import. scripts/verify-packages.mjs runs it as an installed command. */
import { registerHooks, syncBuiltinESMExports } from "node:module";
import { inspect } from "node:util";
import { createIo } from "src/utils/createIo";
import { createResolve } from "src/utils/createResolve";
import { createTalk } from "src/utils/createTalk";
import { runCli } from "src/utils/runCli";

// Only the report goes here.
const { stdout, stderr, versions } = process;

const folder = process.cwd();
const io = createIo(folder, { stdout, stderr, versions });

let isOver = false;
let hasFailed = false;

registerHooks({ resolve: createResolve(folder) });

// What your code says would stand in the middle of the report, and may end it. The console writes there as well.
for (const name of ["stdout", "stderr"]) {
  Object.defineProperty(process, name, { value: createTalk(stderr) });
}

// For `import { stdout } from "node:process"`.
syncBuiltinESMExports();

// Node would end here, and take the report along.
process.on("uncaughtException", (error) => {
  hasFailed = true;
  io.err(`Something failed, and nobody waited for it:\n\n${inspect(error)}`);
});

// Your code may end the process, or never answer. Nobody should take that for a good end.
process.on("exit", () => {
  if (isOver) {
    return;
  }

  io.err("The process ended before there was a report.");
  process.exitCode = 2;
});

// Whoever reads the output may stop in the middle, as `head` does.
stdout.on("error", () => {});
stderr.on("error", () => {});

const code = await runCli(process.argv.slice(2), io);

// A promise that nobody waits for is only missed now.
await new Promise(setImmediate);

// Your code may still hold something open, so nobody waits for that. Only for the output.
await new Promise((resolve) => {
  stdout.write("", resolve);
});
await new Promise((resolve) => {
  stderr.write("", resolve);
});

isOver = true;
// An answer of code that breaks elsewhere is not worth much.
process.exit(hasFailed ? 2 : code);
