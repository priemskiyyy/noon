import type { Command } from "src/types/Command";
import type { Io } from "src/types/Io";
import type { Order } from "src/types/Order";
import type { Report } from "src/types/Report";
import { createUsage } from "src/utils/createUsage";
import { describeError } from "src/utils/describeError";
import { findCommand } from "src/utils/findCommand";
import { formatProblems } from "src/utils/formatProblems";
import { getMessage } from "src/utils/getMessage";
import { readOrder } from "src/utils/readOrder";

const format = (
  { text, data, problems }: Report,
  { isJson }: Pick<Order, "isJson">,
) => {
  if (isJson) {
    // Without problems it says none, where the command never looked for any.
    return JSON.stringify({ ...data, problems }, null, 2);
  }

  if (problems === undefined) {
    return text;
  }

  return `${text}\n\n${formatProblems(problems)}`;
};

/** Does what somebody typed behind `noon`, and gives back the code to exit with. */
export const runCli = async (given: string[], io: Io) => {
  let order: Order;
  let command: Command;

  try {
    order = readOrder(given);

    if (order.isHelp) {
      io.out(createUsage());

      return 0;
    }

    command = findCommand(order);
  } catch (error) {
    io.err(`${getMessage(error)}\n\n${createUsage()}`);

    return 2;
  }

  try {
    const report = await command.run({ ...order, io });

    io.out(format(report, order));

    return Math.min(report.problems?.length ?? 0, 1);
  } catch (error) {
    io.err(describeError(error));

    return 2;
  }
};
