import type { Order } from "src/types/Order";
import { CommandError } from "src/utils/CommandError";
import { COMMANDS } from "src/utils/COMMANDS";

/** The command that somebody named, when it can do something with all that they typed. */
export const findCommand = ({ name, words, amounts }: Order) => {
  if (name === undefined) {
    throw new CommandError("What should it do?");
  }

  const command = COMMANDS.get(name);

  if (command === undefined) {
    throw new CommandError(`There is no command "${name}".`);
  }

  const [spare] = words.slice(command.words.length);

  if (spare !== undefined) {
    throw new CommandError(`"${spare}" is one word too many for ${name}.`);
  }

  const known: string[] = command.options;

  const strange = Object.entries(amounts).find(
    ([option, amount]) => amount !== undefined && !known.includes(option),
  );

  if (strange !== undefined) {
    throw new CommandError(`--${strange[0]} means nothing to ${name}.`);
  }

  return command;
};
