import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { mutants } from "./mutants.mjs";
import { workspace } from "./packages.mjs";

/** The bugs that cannot be planted any more, because the code they change was written anew. */
export const listMovedBugs = () =>
  mutants.flatMap(({ name, file, before }) => {
    const target = path.join(workspace, file);

    const count = existsSync(target)
      ? readFileSync(target, "utf8").split(before).length - 1
      : 0;

    if (count === 1) {
      return [];
    }

    return [`${file} has the code of "${name}" ${count} times, and not once`];
  });
