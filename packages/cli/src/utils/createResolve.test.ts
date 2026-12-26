import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createResolve } from "src/utils/createResolve";
import { afterAll, beforeAll, expect, test } from "vitest";

let folder = "";

beforeAll(() => {
  folder = mkdtempSync(path.join(tmpdir(), "noon-resolve-"));
  mkdirSync(path.join(folder, "src/parts"), { recursive: true });
  mkdirSync(path.join(folder, "src/screens"));

  for (const file of [
    "silo.ts",
    "parts/index.ts",
    "plain.js",
    "Root.tsx",
    "screens/index.tsx",
  ]) {
    writeFileSync(path.join(folder, "src", file), "");
  }

  // With the name of a package, which Node finds first.
  writeFileSync(path.join(folder, "hono.ts"), "");
});

afterAll(() => {
  rmSync(folder, { recursive: true });
});

const find = (specifier: string, parentURL: string | undefined) => {
  const context = { conditions: [], importAttributes: {}, parentURL };

  // As Node does it: it knows one package and the files that are there under exactly this name, and throws for the rest.
  const { url } = createResolve(folder)(specifier, context, (wanted) => {
    if (wanted === "hono") {
      return { url: wanted };
    }

    if (wanted.startsWith(".") && parentURL?.startsWith("file:") === true) {
      const found = new URL(wanted, parentURL);

      if (statSync(found, { throwIfNoEntry: false })?.isFile() === true) {
        return { url: found.href };
      }
    }

    throw new Error(`Cannot find module '${wanted}'`);
  });

  return url.replace(pathToFileURL(folder).href, "");
};

test.each([
  ["./silo", "/src/silo.ts"],
  ["./silo.ts", "/src/silo.ts"],
  ["./silo.js", "/src/silo.ts"],
  ["./plain.js", "/src/plain.js"],
  ["./parts", "/src/parts/index.ts"],
  ["../src/parts", "/src/parts/index.ts"],
  ["hono", "hono"],
  ["src/silo", "/src/silo.ts"],
  ["src/parts", "/src/parts/index.ts"],
  ["./Root", "/src/Root.tsx"],
  ["src/Root.js", "/src/Root.tsx"],
  ["./screens", "/src/screens/index.tsx"],
])("%s is %s", (specifier, expected) => {
  const parent = pathToFileURL(path.join(folder, "src/createApp.ts")).href;

  expect(find(specifier, parent)).toBe(expected);
});

test("what is nowhere is told by Node", () => {
  for (const [specifier, parent] of [
    ["@/silo", undefined],
    ["./nowhere", pathToFileURL(path.join(folder, "src/createApp.ts")).href],
    ["./silo", "data:text/javascript,"],
  ]) {
    expect(() => find(`${specifier}`, parent)).toThrow(
      `Cannot find module '${specifier}'`,
    );
  }
});
