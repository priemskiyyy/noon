import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "tsdown";
import ts from "typescript";
import { packages, workspace } from "./packages.mjs";

const artifacts = path.join(workspace, ".artifacts");
const consumer = mkdtempSync(path.join(tmpdir(), "noon-consumer-"));

const run = (command, args, cwd = consumer, env = {}) => {
  try {
    return execFileSync(command, args, {
      cwd,
      encoding: "utf8",
      stdio: "pipe",
      env: { ...process.env, ...env },
    });
  } catch (error) {
    throw new Error(
      `${command} ${args.join(" ")} failed:\n${error.stdout}\n${error.stderr}`,
      { cause: error },
    );
  }
};

/** Puts a package that passed next to its checksum, where publish.yml finds it. */
const stage = ({ name }, tarball) => {
  const directory = path.join(artifacts, "release", name);
  const file = path.basename(tarball);
  const hash = createHash("sha256").update(readFileSync(tarball)).digest("hex");

  mkdirSync(directory, { recursive: true });
  copyFileSync(tarball, path.join(directory, file));
  writeFileSync(path.join(directory, "SHA256SUMS"), `${hash}  ${file}\n`);
};

const listEntries = ({ exports = {}, bin = {} }) =>
  [
    ...Object.values(exports).flatMap(({ types, import: source }) => [
      types,
      source,
    ]),
    ...Object.values(bin),
  ].map((file) => path.normalize(file));

/** What an app downloads for this, in bytes, minified and with gzip. */
const measure = async (code) => {
  const entry = path.join(consumer, "measured.js");

  writeFileSync(entry, code);

  const { bundles } = await build({
    config: false,
    cwd: consumer,
    entry: { measured: entry },
    platform: "neutral",
    minify: true,
    dts: false,
    write: false,
    clean: false,
    logLevel: "error",
    deps: { alwaysBundle: [/./] },
  });

  return gzipSync(
    bundles
      .flatMap(({ chunks }) => chunks.map((chunk) => chunk.code ?? ""))
      .join(""),
  ).byteLength;
};

// A little more than it is today, so that nobody makes it heavy without noticing.
const SIZES = {
  everything: {
    code: 'import { days, is, ms, noon } from "@priemskiyyy/noon";\nexport const all = [days, ms, noon, is.clock, is.day, is.duration, is.weekday, is.zone];',
    limit: 1_949,
  },
  ms: { code: 'export { ms } from "@priemskiyyy/noon";', limit: 400 },
  // One check, as a library takes it. When `is` becomes one object, all of them are in here.
  "ms and is.duration": {
    code: 'import { is, ms } from "@priemskiyyy/noon";\nexport const read = (value) => (is.duration(value) ? ms(value) : null);',
    limit: 400,
  },
};

/** Uses what is published like an app does, and like its tests do. */
const APP = `import { days, is, ms, noon } from "@priemskiyyy/noon";
import type { Clock, Day, Duration, Visit, Weekday } from "@priemskiyyy/noon";
import { attack, createTraveller, nights } from "@priemskiyyy/noon/testing";

const patience: Duration = "5s";
const clock: Clock = "09:00";
const day: Day = "2026-12-25";
const friday: Weekday = days.weekday(day);
const now = () => Date.parse("2026-12-25T21:30:00Z");

// Without a type of its own, so that a declaration has to name what it is.
export const berlin = noon("Europe/Berlin", { now });

const last: Visit = berlin.visit(null).visit;
const ada = createTraveller({ zone: "Europe/Berlin", day, clock });

ada.fly("Asia/Tokyo", "12h");

console.log(
  JSON.stringify([
    ms(patience),
    friday,
    is.clock("9:00"),
    berlin.next(clock),
    berlin.quiet({ from: "22:00", until: "08:00" }),
    last,
    ada.here().today(),
    nights("Europe/Berlin", 2026).length,
    await attack({ today: ({ zone, now }) => noon(zone).day(now) }),
  ]),
);
`;

const ANSWER = [
  5000,
  "friday",
  false,
  "2026-12-26T08:00:00.000Z",
  "2026-12-26T07:00:00.000Z",
  { day: "2026-12-25", zone: "Europe/Berlin" },
  "2026-12-26",
  2,
  [],
];

/** The types are published too, so a slip has to be one there. */
const SLIPS = [
  [
    `import type { Duration } from "@priemskiyyy/noon";

export const slip: Duration = "5 seconds";
`,
    "TS2322",
  ],
  [
    `import { noon } from "@priemskiyyy/noon";

export const slip = noon("UTC").next("9:00");
`,
    "TS2345",
  ],
  [
    `import { attack } from "@priemskiyyy/noon/testing";

export const slip = attack({ today: () => new Date() });
`,
    "TS2322",
  ],
];

const FORBIDDEN = [ts.SyntaxKind.AnyKeyword, ts.SyntaxKind.ReadonlyKeyword];

/** The installed command, on a file that nobody has compiled, and that was written for a bundler. */
const verifyCommand = () => {
  const command = (...args) => {
    const { status, stdout, stderr } = spawnSync(
      "node_modules/.bin/noon",
      args,
      { cwd: consumer, encoding: "utf8", timeout: 20_000 },
    );

    return { status, stdout, stderr };
  };

  mkdirSync(path.join(consumer, "src"));
  writeFileSync(
    path.join(consumer, "src/getDay.ts"),
    "export const getDay = (now: Date) => now.toISOString().slice(0, 10);\n",
  );
  writeFileSync(
    path.join(consumer, "src/yours.ts"),
    `import { stdout } from "node:process";
import { getDay } from "src/getDay";

console.log("somebody talks");
process.stdout.write("somebody writes\\n");
stdout.write("somebody imports it\\n");

export const yours = { today: ({ now }: { now: Date }) => getDay(now) };
`,
  );
  writeFileSync(
    path.join(consumer, "src/never.ts"),
    "export default { today: () => new Promise(() => {}) };\n",
  );
  writeFileSync(path.join(consumer, "src/leaving.ts"), "process.exit(0);\n");
  writeFileSync(
    path.join(consumer, "src/careless.ts"),
    `import { noon } from "@priemskiyyy/noon";

Promise.reject(new Error("nobody awaits"));

export default {
  today: ({ zone, now }: { zone: string; now: Date }) => noon(zone).day(now),
};
`,
  );

  const wrong = command("attack", "src/yours.ts", "--json");

  assert.equal(wrong.status, 1, wrong.stderr);
  assert.equal(JSON.parse(wrong.stdout).problems.length, 4);
  assert.match(
    wrong.stderr,
    /somebody talks\nsomebody writes\nsomebody imports it/,
  );
  assert.equal(command("stress", "src/yours.ts", "--runs", "50").status, 1);
  assert.deepEqual(command("at", "Europe/Berlin", "2026-12-25", "09:00"), {
    status: 0,
    stdout: "2026-12-25T08:00:00.000Z\n",
    stderr: "",
  });

  const careless = command("attack", "src/careless.ts");

  assert.equal(careless.status, 2, careless.stdout);
  assert.match(careless.stdout, /No problem was found\./);
  assert.match(careless.stderr, /nobody waited for it.*nobody awaits/s);

  for (const file of ["src/never.ts", "src/leaving.ts"]) {
    const { status, stderr } = command("attack", file);

    assert.equal(status, 2, file);
    assert.match(stderr, /The process ended before there was a report\./);
  }
};

/** A library that has Noon inside, built by its own `tsdown.config.ts`. */
const verifyBundled = (tarball) => {
  const library = path.join(consumer, "library");
  const source = path.join(workspace, "tests/bundled");

  const { exports } = JSON.parse(
    readFileSync(path.join(source, "package.json"), "utf8"),
  );

  mkdirSync(library);

  for (const entry of ["src", "tsdown.config.ts"]) {
    cpSync(path.join(source, entry), path.join(library, entry), {
      recursive: true,
    });
  }

  writeFileSync(
    path.join(library, "package.json"),
    JSON.stringify({
      name: "some-library",
      version: "1.0.0",
      type: "module",
      files: ["dist"],
      exports,
      devDependencies: { "@priemskiyyy/noon": `file:${tarball}` },
    }),
  );
  writeFileSync(
    path.join(library, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        module: "preserve",
        moduleResolution: "bundler",
        target: "es2022",
        types: [],
        paths: { "src/*": ["./src/*"] },
      },
      include: ["src"],
    }),
  );

  // With pnpm, which keeps a package in a folder of its own.
  run("pnpm", ["install", "--offline", "--ignore-workspace"], library);

  for (const tool of ["tsdown", "typescript"]) {
    symlinkSync(
      path.join(workspace, "node_modules", tool),
      path.join(library, "node_modules", tool),
    );
  }

  run(path.join(workspace, "node_modules/.bin/tsdown"), [], library);

  const [packed] = JSON.parse(run("npm", ["pack", "--json"], library));
  const files = packed.files.map((file) => file.path);

  assert(files.includes("dist/noon/utils/ms.js"));
  assert(
    files.includes("dist/noon/LICENSE"),
    "Noon lies inside without its license",
  );
  assert(files.includes("dist/noon/types/Place.d.ts"));

  for (const file of files) {
    assert.doesNotMatch(file, /node_modules/);
    // The maps say where a file came from.
    assert(
      file.endsWith(".map") ||
        !readFileSync(path.join(library, file), "utf8").includes(
          'from "@priemskiyyy/noon',
        ),
      `${file} still wants Noon`,
    );
  }

  const app = path.join(library, "app");

  mkdirSync(app);
  writeFileSync(
    path.join(app, "package.json"),
    JSON.stringify({ name: "app", private: true, type: "module" }),
  );
  run(
    "npm",
    [
      "install",
      "--offline",
      "--no-audit",
      "--no-fund",
      path.join(library, packed.filename),
    ],
    app,
  );
  assert.deepEqual(readdirSync(path.join(app, "node_modules")).toSorted(), [
    ".package-lock.json",
    "some-library",
  ]);
  writeFileSync(
    path.join(app, "app.ts"),
    `import { createReminder, getPatience, type Reminder } from "some-library";

const reminder: Reminder = { zone: "UTC", clock: "09:00", on: ["monday"], last: null };
const { next, seen, there } = createReminder(reminder);
const isMonday: boolean = there.day(next) > "2026" && next.getUTCDay() === 1;

console.log(getPatience("2m"), seen.kind, isMonday);
`,
  );
  writeFileSync(
    path.join(app, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        module: "nodenext",
        target: "es2022",
        lib: ["es2022", "dom"],
        types: [],
        noEmit: true,
      },
    }),
  );
  run(path.join(workspace, "node_modules/.bin/tsc"), ["-p", "."], app);
  assert.equal(run("node", ["app.ts"], app), "120000 first true\n");
};

const verifyDeclaration = (file) => {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
  );

  const visit = (node) => {
    // `-readonly` takes one away.
    if (ts.isMappedTypeNode(node)) {
      assert(
        node.readonlyToken === undefined ||
          node.readonlyToken.kind === ts.SyntaxKind.MinusToken,
        `${file} adds readonly`,
      );
    }

    assert(
      !FORBIDDEN.includes(node.kind),
      `${file} exposes ${ts.SyntaxKind[node.kind]}`,
    );
    ts.forEachChild(node, visit);
  };

  visit(source);
};

try {
  mkdirSync(artifacts, { recursive: true });
  rmSync(path.join(artifacts, "release"), { recursive: true, force: true });

  const tarballs = packages.map(({ directory, manifest }) => {
    const root = path.join(workspace, directory);

    run("pnpm", ["exec", "publint", "--strict", directory], workspace);

    const [packed] = JSON.parse(
      run(
        "npm",
        ["pack", "--ignore-scripts", "--json", "--pack-destination", artifacts],
        root,
      ),
    );

    const files = packed.files.map((file) => file.path);

    for (const required of ["README.md", "LICENSE", ...listEntries(manifest)]) {
      assert(files.includes(required), `${manifest.name} ships no ${required}`);
    }

    assert.deepEqual(
      files.filter((file) =>
        /^src\/|\.(?:test|fixture|contracts)\.|\/contracts\//.test(file),
      ),
      [],
      `${manifest.name} ships files that nobody needs`,
    );

    for (const field of ["dependencies", "optionalDependencies"]) {
      assert.equal(manifest[field], undefined, `${manifest.name} has ${field}`);
    }

    assert(
      manifest.scripts?.["lint:typescript"] !== undefined,
      `${manifest.name} has no lint:typescript, so nobody checks its types`,
    );

    for (const file of readdirSync(path.join(root, "dist"), {
      recursive: true,
    })) {
      const source = path.join(root, "dist", file);

      if (!/\.(?:js|d\.ts)$/.test(file)) {
        continue;
      }

      assert(
        !/from\s+["']src\//.test(readFileSync(source, "utf8")),
        `${file} kept the src alias`,
      );

      if (file.endsWith(".d.ts")) {
        verifyDeclaration(source);
      }
    }

    return path.join(artifacts, packed.filename);
  });

  writeFileSync(
    path.join(consumer, "package.json"),
    JSON.stringify({ name: "consumer", private: true, type: "module" }),
  );
  run("npm", [
    "install",
    "--offline",
    "--legacy-peer-deps",
    "--no-audit",
    "--no-fund",
    ...tarballs,
  ]);

  writeFileSync(path.join(consumer, "app.ts"), APP);

  writeFileSync(
    path.join(consumer, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        exactOptionalPropertyTypes: true,
        skipLibCheck: false,
        declaration: true,
        outDir: "out",
        target: "es2022",
        module: "nodenext",
        lib: ["es2022", "dom"],
        types: [],
      },
    }),
  );

  for (const compiler of [
    "node_modules/.bin/tsc",
    "tools/typescript-7/node_modules/.bin/tsc",
  ]) {
    for (const [slip, code] of SLIPS) {
      writeFileSync(path.join(consumer, "slip.ts"), slip);
      assert.throws(
        () => run(path.join(workspace, compiler), ["-p", "."]),
        new RegExp(String.raw`slip\.ts\(3,\d+\): error ${code}`),
      );
    }

    rmSync(path.join(consumer, "slip.ts"));
    run(path.join(workspace, compiler), ["-p", "."]);

    // What a library publishes must not name a file inside of Noon.
    assert.doesNotMatch(
      readFileSync(path.join(consumer, "out/app.d.ts"), "utf8"),
      /dist/,
    );
  }

  // As it is, because Node takes the types away itself.
  assert.deepEqual(JSON.parse(run("node", ["app.ts"])), ANSWER);
  verifyCommand();
  verifyBundled(
    tarballs[
      packages.findIndex(({ manifest }) => manifest.name.endsWith("/noon"))
    ],
  );

  const sizes = [];

  for (const [name, { code, limit }] of Object.entries(SIZES)) {
    const size = await measure(code);

    assert(size <= limit, `${name} has ${size} bytes, and ${limit} are enough`);
    sizes.push(`${name} ${(size / 1000).toFixed(2)} KB`);
  }

  for (const [index, { manifest }] of packages.entries()) {
    stage(manifest, tarballs[index]);
  }

  console.log(
    `${packages.length} packages: packed, installed, run and type-checked on TypeScript 6 and 7. ${sizes.join(", ")}`.trimEnd(),
  );
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
