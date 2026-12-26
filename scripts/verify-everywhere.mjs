import { execFileSync } from "node:child_process";
import path from "node:path";
import { Miniflare } from "miniflare";
import { chromium } from "playwright";
import { build } from "vite";
import { packages, workspace } from "./packages.mjs";

// Runs the check of `tests/everywhere` in a Worker of Cloudflare and in Chrome, with the build and not with the sources. The third place is a phone: `examples/expo` shows the same lines.

const source = path.join(workspace, "tests/everywhere/src");
const core = packages.find(({ manifest }) => manifest.name.endsWith("/noon"));

const bundle = async (entry, format) => {
  const [{ output }] = await build({
    configFile: false,
    root: workspace,
    logLevel: "error",
    resolve: {
      alias: [
        { find: /^src\//u, replacement: `${source}/` },
        {
          find: core.manifest.name,
          replacement: path.join(core.directory, "dist/index.js"),
        },
      ],
    },
    build: {
      write: false,
      target: "es2022",
      lib: { entry: path.join(source, entry), formats: [format], name: "Noon" },
    },
  });

  return output[0].code;
};

const failed = [];

const show = (place, lines) => {
  console.log(`${place}\n${lines.join("\n")}\n`);

  // Nothing at all would have no NO in it either.
  if (lines.length < 10 || lines.some((line) => line.startsWith("NO"))) {
    failed.push(place);
  }
};

const worker = new Miniflare({
  workers: [
    {
      config: {
        name: "noon",
        compatibilityDate: "2026-12-01",
        // Without it a Worker has no `process`, and Noon must not need one.
        compatibilityFlags: ["no_nodejs_compat", "no_nodejs_compat_v2"],
        manifest: {
          mainModule: "worker.js",
          modulesRoot: "/",
          modules: {
            "worker.js": {
              type: "esm",
              contents: await bundle("worker.ts", "es"),
            },
          },
        },
      },
    },
  ],
});

const response = await worker.dispatchFetch("http://noon.test/");

show("A Worker, in workerd", (await response.text()).split("\n"));
await worker.dispose();

const page = await bundle("page.ts", "iife");

const browser = await chromium.launch(
  process.env.CHROME === undefined
    ? {}
    : { executablePath: process.env.CHROME },
);

// The same machine, believing that it is somewhere else.
for (const timezoneId of [
  "Europe/Berlin",
  "America/New_York",
  "Asia/Kathmandu",
  "Australia/Lord_Howe",
  "Africa/Cairo",
  "America/St_Johns",
  "Pacific/Apia",
]) {
  const context = await browser.newContext({ timezoneId });
  const tab = await context.newPage();

  await tab.addScriptTag({ content: page });
  show(
    `Chrome ${browser.version()} in ${timezoneId}`,
    await tab.evaluate(() => globalThis.lines),
  );
  await context.close();
}

await browser.close();

// Bun has the engine of Safari, and nothing here installs it: `BUN=$(which bun) pnpm test:everywhere`.
if (process.env.BUN !== undefined) {
  for (const zone of ["UTC", "America/St_Johns", "Pacific/Kiritimati"]) {
    const lines = execFileSync(process.env.BUN, ["run", "-"], {
      input: `${page}\nconsole.log(globalThis.lines.join("\\n"));`,
      encoding: "utf8",
      env: { ...process.env, TZ: zone },
    });

    show(`Bun in ${zone}`, lines.trimEnd().split("\n"));
  }
}

if (failed.length > 0) {
  console.error(`It is wrong in: ${failed.join("; ")}`);
  process.exit(1);
}

console.log("The check says no NO in a Worker and in Chrome in 7 zones.");
