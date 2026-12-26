import path from "node:path";
import type { Writable } from "node:stream";
import { pathToFileURL } from "node:url";
import type { Io } from "src/types/Io";

/** The two places to write to, and the modules as they are seen from this folder. */
export const createIo = (
  folder: string,
  {
    stdout,
    stderr,
    versions,
  }: { stdout: Writable; stderr: Writable; versions: NodeJS.ProcessVersions },
): Io => ({
  out: (text) => {
    stdout.write(`${text}\n`);
  },
  err: (text) => {
    stderr.write(`${text}\n`);
  },
  load: async (file) => {
    const loaded: unknown = await import(
      pathToFileURL(path.resolve(folder, file)).href
    );

    return loaded;
  },
  // A Node without the rules of its own takes those of the system.
  versions: { node: versions.node, tz: versions.tz ?? "this system" },
});
