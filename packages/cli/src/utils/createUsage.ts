import { COMMANDS } from "src/utils/COMMANDS";

const OUTRO = `<file> is a module with your code, as its default export or as \`yours\`:

  export const yours = {
    today: ({ zone, now }) => getLocalDay(now, zone),
    next: ({ zone, now, clock }) => getNextReminder(zone, clock, now),
  };

<year> is this one, when you leave it out. --runs is 1000 and --seed is 1.
--json answers for a program.

Exits with 0 when no problem was found, with 1 when there was one, and with 2 when it could not do it.`;

/** What there is to type, from the commands themselves. */
export const createUsage = () => {
  const lines = [...COMMANDS].map(([name, { words, options, says }]) => {
    const all = [
      name,
      ...words.map((word) => `<${word}>`),
      ...options.map((option) => `--${option}`),
    ];

    return `  noon ${all.join(" ")}\n      ${says}\n`;
  });

  return ["Usage:", "", ...lines, OUTRO].join("\n");
};
