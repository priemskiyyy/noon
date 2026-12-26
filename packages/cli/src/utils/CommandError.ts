/** What was asked for cannot be done, and the message says why. Where it was thrown helps nobody. */
export class CommandError extends Error {
  override name = "CommandError";
}
