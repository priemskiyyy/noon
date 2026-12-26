import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { noon } from "@priemskiyyy/noon";
import type { Yours } from "@priemskiyyy/noon/testing";
import { COMMANDS } from "src/utils/COMMANDS";
import { createIo } from "src/utils/createIo";
import { NEWS } from "src/utils/NEWS";
import { runCli } from "src/utils/runCli";
import { afterEach, describe, expect, test, vi } from "vitest";

const yours: Yours = {
  today: ({ zone, now }) => noon(zone).day(now),
};

const wrong: Yours = {
  today: ({ now }) => now.toISOString().slice(0, 10),
};

/** What somebody sees who types this. */
const type = async (line: string, loaded: unknown = { yours }) => {
  const said: string[] = [];
  const complained: string[] = [];

  const code = await runCli(line.split(" ").filter(Boolean), {
    out: (text) => said.push(text),
    err: (text) => complained.push(text),
    load: () => Promise.resolve(loaded),
    versions: { node: "22.0.0", tz: "2026f" },
  });

  return { code, out: said.join("\n"), err: complained.join("\n") };
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("attack and stress", () => {
  test("find nothing in what is right", async () => {
    expect(await type("attack dates.ts")).toEqual({
      code: 0,
      out: "Asked for today, where such code goes wrong.\n\nNo problem was found.",
      err: "",
    });
    expect(await type("stress dates.ts --runs 20 --seed 3")).toEqual({
      code: 0,
      out: "Asked for today, 20 times each with the seed 3.\n\nNo problem was found.",
      err: "",
    });
  });

  test("say what is wrong, and end with 1", async () => {
    const { code, out } = await type("attack dates.ts", { yours: wrong });

    expect(code).toBe(1);
    expect(out).toMatch(/4 problems:\n{2} {2}today, on an ordinary day: wrong/);

    const lines: [string, number][] = [
      ["stress dates.ts --runs 50", 1],
      ["stress dates.ts --runs 50 --seed 7", 7],
    ];

    for (const [line, seed] of lines) {
      const stressed = await type(line, { yours: wrong });

      expect(stressed.code).toBe(1);
      expect(stressed.out).toMatch(/1 problem:\n{2} {2}today: wrong /);
      expect(stressed.out).toMatch(new RegExp(`\\(seed ${seed}\\)$`));
    }
  });

  test("keep together what has more than one line", async () => {
    const broken: Yours = {
      today: () => {
        throw new Error("no day\nin this table");
      },
    };

    const { out } = await type("stress dates.ts --runs 5", { yours: broken });

    expect(out).toMatch(/\n {2}today: .*Error: no day\n {2}in this table/);
  });

  test("answer for a program", async () => {
    const { code, out } = await type("stress dates.ts --json --runs 5");

    expect(code).toBe(0);
    expect(JSON.parse(out)).toEqual({
      asked: ["today"],
      runs: 5,
      seed: 1,
      problems: [],
    });
  });

  test("take the default export, and that of a file for require", async () => {
    for (const loaded of [
      { default: yours },
      { default: { yours } },
      { yours, default: () => "something else" },
    ]) {
      expect((await type("attack dates.ts", loaded)).code).toBe(0);
    }
  });

  test("say what is missing", async () => {
    for (const loaded of [{}, { yours: 1 }, { default: null }, null]) {
      const { code, err } = await type("attack dates.ts", loaded);

      expect(code).toBe(2);
      expect(err).toMatch(/^dates\.ts exports nothing to ask\. It needs your/);
    }

    const { code, err } = await type("attack dates.ts", { yours: { nxt: 1 } });

    expect(code).toBe(2);
    expect(err).toMatch(/^There is nothing to ask in \["nxt"\]\./);
    expect((await type("attack")).err).toMatch(/^Which file\? It needs your/);
    expect((await type("stress dates.ts --runs 0")).err).toBe(
      "0 is not a number of runs. Write it like 1000.",
    );
  });
});

describe("nights", () => {
  test("shows the nights of a zone", async () => {
    expect((await type("nights Europe/Berlin 2026")).out).toBe(
      [
        "2026-03-29T01:00:00.000Z  2026-03-29 from 02:00 until 03:00 is skipped",
        "2026-10-25T01:00:00.000Z  2026-10-25 from 02:00 until 03:00 comes twice",
      ].join("\n"),
    );
    expect((await type("nights Pacific/Apia 2011")).out).toMatch(
      "2011-12-30 from 00:00 until 2011-12-31 00:00 is skipped",
    );
    expect((await type("nights Asia/Tokyo 2026")).out).toBe(
      "Nobody touches the clocks of Asia/Tokyo in 2026.",
    );
  });

  test("shows those of this year, when nobody says which", async () => {
    vi.useFakeTimers({ now: Date.UTC(2031, 5) });

    const { out } = await type("nights America/New_York --json");

    expect(JSON.parse(out)).toMatchObject({
      zone: "America/New_York",
      year: 2031,
      nights: [{ kind: "skipped" }, { kind: "repeated" }],
    });
  });

  test("refuses what is no zone and no year", async () => {
    expect(await type("nights Atlantis")).toEqual({
      code: 2,
      out: "",
      err: '"Atlantis" is not a time zone. Write it like Europe/Berlin.',
    });
    expect((await type("nights")).err).toBe(
      "Which time zone? Write it like Europe/Berlin.",
    );
    expect((await type("nights UTC 26")).err).toBe(
      '"26" is not a year. Write it like 2026.',
    );
  });
});

describe("at", () => {
  test("says when it is that time there", async () => {
    expect((await type("at Asia/Tokyo 2026-12-25 09:00")).out).toBe(
      "2026-12-25T00:00:00.000Z",
    );

    for (const skipped of ["02:00", "02:30", "02:59"]) {
      expect((await type(`at Europe/Berlin 2026-03-29 ${skipped}`)).out).toBe(
        "2026-03-29T01:00:00.000Z\nThe clocks skip this time, so it is the first moment after it.",
      );
    }

    expect((await type("at Europe/Berlin 2026-10-25 02:30")).out).toBe(
      "2026-10-25T00:30:00.000Z\nThis time comes twice, and it is the first one.",
    );
  });

  test("the hour after the change is a time like any other", async () => {
    const { out } = await type("at Europe/Berlin 2026-03-29 03:00 --json");

    expect(JSON.parse(out)).toEqual({
      zone: "Europe/Berlin",
      day: "2026-03-29",
      clock: "03:00",
      moment: "2026-03-29T01:00:00.000Z",
      kind: null,
    });
  });

  test("refuses what is no day and no time", async () => {
    expect((await type("at UTC 2026-02-30 09:00")).err).toBe(
      '"2026-02-30" is not a day. Write it like 2026-12-25.',
    );
    expect((await type("at UTC 2026-02-28 9:00")).err).toBe(
      '"9:00" is not a time. Write it like 09:00.',
    );
  });
});

describe("doctor", () => {
  test("names everything that this machine does not know", async () => {
    vi.stubEnv("TZ", "Asia/Tokyo");

    const { code, out } = await type("doctor");

    expect(out).toMatch(
      /^Node 22\.0\.0 with the rules of 2026f, in Asia\/Tokyo\./,
    );

    // As many as this Node is behind.
    const { tz = "" } = process.versions;
    const later = NEWS.filter(({ version }) => version > tz);

    expect(out.match(/It does not know \d{4}\w\./g)?.length ?? 0).toBe(
      later.length,
    );
    expect(code).toBe(Math.min(later.length, 1));
  });

  test("notices a machine that does not know where it is", async () => {
    vi.stubEnv("TZ", "Nowhere/Else");

    const { code, out } = await type("doctor");

    expect(code).toBe(1);
    expect(out).toMatch("in no zone that it could name.");
    expect(out).toMatch("This machine does not say in which zone it is");
    expect(out).toMatch("Set TZ, for example TZ=UTC.");
  });
});

describe("the command itself", () => {
  test.each(["--help", "-h"])("%s says what there is to type", async (line) => {
    const { code, out } = await type(line);

    expect(code).toBe(0);

    for (const name of COMMANDS.keys()) {
      expect(out).toContain(`  noon ${name}`);
    }

    expect(out).toContain("noon stress <file> --runs --seed");
  });

  test("refuses what means nothing, and says what does", async () => {
    const mistakes: [string, string][] = [
      ["", "What should it do?"],
      ["attak dates.ts", 'There is no command "attak".'],
      ["attack a.ts b.ts", '"b.ts" is one word too many for attack.'],
      ["attack a.ts --runs 3", "--runs means nothing to attack."],
      ["stress a.ts --seed soon", '--seed is a whole number, and not "soon".'],
      ["stress a.ts --runs 1.5", '--runs is a whole number, and not "1.5".'],
      ["stress a.ts --sed 3", "Unknown option '--sed'."],
    ];

    for (const [line, says] of mistakes) {
      const { code, out, err } = await type(line);

      expect(code).toBe(2);
      expect(out).toBe("");
      expect(err.startsWith(says)).toBe(true);
      expect(err).toContain("Usage:");
    }
  });

  test("loads the file from where it runs, and says where it broke", async () => {
    const folder = mkdtempSync(path.join(tmpdir(), "noon-cli-"));
    const stdout = new PassThrough();
    const stderr = new PassThrough();
    const versions = { ...process.versions, tz: undefined };
    const io = createIo(folder, { stdout, stderr, versions });

    writeFileSync(
      path.join(folder, "dates.mjs"),
      "export const yours = { today: () => '' };",
    );
    writeFileSync(
      path.join(folder, "broken.mjs"),
      "throw new Error('no key');",
    );

    expect(io.versions.tz).toBe("this system");
    expect(await runCli(["attack", "dates.mjs"], io)).toBe(1);
    expect(`${stdout.read()}`).toMatch(/and yours says ""/);
    expect(await runCli(["attack", "broken.mjs"], io)).toBe(2);
    expect(`${stderr.read()}`).toMatch(
      /^broken\.mjs could not be loaded\.\n{2}Error: no key\n {4}at /,
    );

    rmSync(folder, { recursive: true });
  });

  test("shows whatever else is thrown, and where", async () => {
    const strange: Yours = {};

    Object.defineProperty(strange, "today", {
      enumerable: true,
      get: () => {
        throw new TypeError("a trap");
      },
    });

    const { code, err } = await type("attack a.ts", { yours: strange });

    expect(code).toBe(2);
    expect(err).toMatch(/^TypeError: a trap\n {4}at /);
  });
});
