/** What the command reads and writes, so that a test can stand in for the process. */
export type Io = {
  out: (text: string) => void;
  err: (text: string) => void;
  /** What the module at this path exports. The path may start where the command runs. */
  load: (file: string) => Promise<unknown>;
  /** What this program says that it is. */
  versions: { node: string; tz: string };
};
