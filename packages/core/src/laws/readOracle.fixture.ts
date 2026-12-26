import { readFileSync } from "node:fs";
import type { Clock } from "src/types/Clock";
import type { Day } from "src/types/Day";

/** The questions of `tools/oracle`, each with the answer of Python. */
type Oracle = {
  zones: string[];
  day: [zone: string, now: number, day: Day][];
  at: [zone: string, day: Day, clock: Clock, moment: number][];
  next: [zone: string, now: number, clock: Clock, moment: number][];
  quiet: [
    zone: string,
    now: number,
    from: Clock,
    until: Clock,
    end: number | null,
  ][];
};

type Kind = "day" | "at" | "next" | "quiet";

/** The same before anybody looked into the rows. */
type Rows = { [Each in Kind]: unknown[][] };

/** Where the answer depends on the version of the rules: the first version that gives it, and the answer. */
type Moved = { versions: string[] } & {
  [Each in Kind]: { [index: string]: [version: string, answer: unknown][] };
};

const KINDS: Kind[] = ["day", "at", "next", "quiet"];

const holdsKinds = (content: unknown): content is object =>
  typeof content === "object" &&
  content !== null &&
  KINDS.every((kind) => kind in content);

// Both files are written by Python, so a look at their shape is enough.
const isRows = (content: unknown): content is Rows => holdsKinds(content);

const isOracle = (content: unknown): content is Oracle =>
  holdsKinds(content) && "zones" in content;

const isMoved = (content: unknown): content is Moved =>
  holdsKinds(content) && "versions" in content;

const read = <Content>(
  file: string,
  isRight: (content: unknown) => content is Content,
) => {
  const content: unknown = JSON.parse(
    readFileSync(new URL(`../../../../${file}`, import.meta.url), "utf8"),
  );

  if (!isRight(content)) {
    throw new Error(`${file} is not what Python writes.`);
  }

  return content;
};

/** What Python says with the rules that this engine has. An engine that is a year older is not wrong, and neither is Noon in it. */
export const readOracle = (version = process.versions.tz ?? "none") => {
  const oracle = read("tools/oracle/questions.rows.json", isRows);
  const moved = read("tools/oracle/moved.rows.json", isMoved);
  const known = moved.versions.indexOf(version);

  if (known === -1) {
    throw new Error(
      `This engine has the rules of ${version}, and Python was asked about ${moved.versions[0]} to ${moved.versions.at(-1)}. tools/oracle/README.md says how to ask it again.`,
    );
  }

  const answerRows = (kind: Kind) =>
    oracle[kind].map((row, index) => {
      const changes = moved[kind][`${index}`];

      if (changes === undefined) {
        return row;
      }

      const change = changes
        .filter(([since]) => moved.versions.indexOf(since) <= known)
        .at(-1);

      return [...row.slice(0, -1), change?.[1]];
    });

  const answered: unknown = {
    ...oracle,
    day: answerRows("day"),
    at: answerRows("at"),
    next: answerRows("next"),
    quiet: answerRows("quiet"),
  };

  if (!isOracle(answered)) {
    throw new Error("tools/oracle/questions.rows.json names no zones.");
  }

  return answered;
};
