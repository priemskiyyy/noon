import { attackYours } from "src/commands/attackYours";
import { examine } from "src/commands/examine";
import { findMoment } from "src/commands/findMoment";
import { listNights } from "src/commands/listNights";
import { stressYours } from "src/commands/stressYours";
import type { Command } from "src/types/Command";

/** Every command under its name. The help is made of these. */
export const COMMANDS = new Map<string, Command>([
  ["attack", attackYours],
  ["stress", stressYours],
  ["nights", listNights],
  ["at", findMoment],
  ["doctor", examine],
]);
