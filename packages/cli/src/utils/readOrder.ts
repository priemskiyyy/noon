import { parseArgs } from "node:util";
import type { Amounts } from "src/types/Amounts";
import type { Order } from "src/types/Order";
import { CommandError } from "src/utils/CommandError";

const readAmount = (name: keyof Amounts, text: string | undefined) => {
  if (text === undefined) {
    return undefined;
  }

  if (!/^\d{1,15}$/.test(text)) {
    throw new CommandError(`--${name} is a whole number, and not "${text}".`);
  }

  return Number.parseInt(text, 10);
};

export const readOrder = (given: string[]): Order => {
  const { values, positionals } = parseArgs({
    args: given,
    allowPositionals: true,
    options: {
      runs: { type: "string" },
      seed: { type: "string" },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });

  const [name, ...words] = positionals;

  return {
    name,
    words,
    amounts: {
      runs: readAmount("runs", values.runs),
      seed: readAmount("seed", values.seed),
    },
    isJson: values.json,
    isHelp: values.help,
  };
};
