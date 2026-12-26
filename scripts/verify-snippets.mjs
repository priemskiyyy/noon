import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import ts from "typescript";
import { packages, workspace } from "./packages.mjs";
import { writeAnswers } from "./writeAnswers.mjs";

// Compiles every `ts` and `tsx` fence of the READMEs and the documentation against the built packages, so an example cannot drift from the API it shows. Where a line says what it gives, `writeAnswers.mjs` makes a test of it.
//
// A file is one application. A fence whose first line is `// src/noon.ts` is that module for the other fences. `expect-error=TS2322` after the language requires that error.

const output = path.join(workspace, ".artifacts", "snippets");
const FENCE = /^```(tsx?)(?: (.*))?$/;
// Any fence, also in a quote and in a list.
const OPENING = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)*(?:`{3,}|~{3,})([^`~]*)$/;
const CLOSING = /^[\s>]*(?:`{3,}|~{3,})\s*$/;
// What looks like code to a reader, or does not say what it is.
const UNREAD = /^\W*(?:(?:[cm]?[jt]sx?|typescript|javascript)\b|$)/i;

// These pages show libraries that the workspace itself does not need. Whoever has them lends them.
const LENDERS = {};

const failures = [];
let checked = 0;
let answers = 0;

const listMarkdown = (directory) =>
  readdirSync(path.join(workspace, directory), {
    recursive: true,
    withFileTypes: true,
  }).flatMap(({ name, parentPath }) => {
    if (!name.endsWith(".md") || parentPath.includes("node_modules")) {
      return [];
    }

    return [path.relative(workspace, path.join(parentPath, name))];
  });

const readFences = (file) => {
  const fences = [];
  let open = null;

  for (const [index, text] of readFileSync(path.join(workspace, file), "utf8")
    .split("\n")
    .entries()) {
    if (open !== null && !CLOSING.test(text)) {
      open.body.push(text);
      continue;
    }

    if (open !== null) {
      fences.push(...(open.extension === undefined ? [] : [open]));
      open = null;
      continue;
    }

    const [opening, language] = text.match(OPENING) ?? [];

    if (opening === undefined) {
      continue;
    }

    const [, extension, properties = ""] = text.match(FENCE) ?? [];

    open = { file, line: index + 1, extension, properties, body: [] };

    if (extension === undefined && UNREAD.test(language)) {
      failures.push(
        `${file}:${index + 1}: write this fence as \`\`\`ts or \`\`\`tsx at the start of the line, or name its language, or nobody checks it`,
      );
    }
  }

  return fences;
};

rmSync(output, { recursive: true, force: true });

const options = ts.convertCompilerOptionsFromJson(
  {
    target: "ES2022",
    lib: ["ES2022", "DOM", "DOM.Iterable"],
    module: "ESNext",
    moduleResolution: "Bundler",
    strict: true,
    noUncheckedIndexedAccess: true,
    exactOptionalPropertyTypes: true,
    skipLibCheck: true,
    noEmit: true,
    // Node reads a config, and wants the ending.
    allowImportingTsExtensions: true,
    types: ["node"],
  },
  workspace,
).options;

const paths = Object.fromEntries(
  packages.flatMap(({ directory, manifest }) =>
    Object.entries(manifest.exports ?? {}).map(([entry, { types }]) => [
      path.posix.join(manifest.name, entry),
      [path.join(workspace, directory, types)],
    ]),
  ),
);

const files = [
  "README.md",
  ...listMarkdown("docs"),
  ...packages.flatMap(({ directory }) => listMarkdown(directory)),
];

for (const file of files) {
  const directory = path.join(output, file.replace(/\W+/g, "_"));
  const fences = readFences(file);
  const written = new Set();

  if (fences.length === 0) {
    continue;
  }

  for (const fence of fences) {
    const [, name] = fence.body[0]?.match(/^\/\/ (src\/[\w/.-]+)$/) ?? [];

    fence.path = path.join(
      directory,
      name ?? `line${fence.line}.${fence.extension}`,
    );

    if (written.has(fence.path)) {
      failures.push(`${file}:${fence.line}: a second fence is ${name} too`);
    }

    written.add(fence.path);
    mkdirSync(path.dirname(fence.path), { recursive: true });
    writeFileSync(fence.path, `${fence.body.join("\n")}\nexport {};\n`);

    const answered = writeAnswers(fence.body.join("\n"));

    if (answered !== null) {
      // Written after it compiled as it is, and run by Vitest.
      answers += answered.count;
      mkdirSync(path.join(directory, "src/answers"), { recursive: true });
      writeFileSync(
        path.join(directory, `src/answers/line${fence.line}.test.ts`),
        answered.code,
      );
    }
  }

  if (LENDERS[file] !== undefined) {
    symlinkSync(
      path.join(workspace, LENDERS[file], "node_modules"),
      path.join(directory, "node_modules"),
    );
  }

  const program = ts.createProgram({
    rootNames: fences.map((fence) => fence.path),
    options: {
      ...options,
      paths: { ...paths, "src/*": [path.join(directory, "src/*")] },
    },
  });

  const diagnostics = ts.getPreEmitDiagnostics(program);

  for (const { file: source, messageText } of diagnostics) {
    if (!written.has(source?.fileName)) {
      failures.push(
        `${source?.fileName ?? file}: ${ts.flattenDiagnosticMessageText(messageText, "\n")}`,
      );
    }
  }

  for (const fence of fences) {
    const own = diagnostics.filter(
      (diagnostic) => diagnostic.file?.fileName === fence.path,
    );

    const codes = own.map(({ code }) => `TS${code}`);
    const [, expected] = fence.properties.match(/expect-error=(TS\d+)/) ?? [];

    checked += 1;

    if (expected !== undefined && codes.join() !== expected) {
      failures.push(
        `${file}:${fence.line}: expected ${expected}, got ${codes.join(", ") || "no error"}`,
      );
    }

    for (const { start, file: source, messageText, code } of own) {
      if (expected === `TS${code}`) {
        continue;
      }

      const { line } = source.getLineAndCharacterOfPosition(start ?? 0);

      failures.push(
        `${file}:${fence.line + line + 1}: TS${code} ${ts.flattenDiagnosticMessageText(messageText, "\n")}`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(
  `${checked} snippets in ${files.length} files compile, and none is skipped. They say ${answers} times what a line gives.`,
);
