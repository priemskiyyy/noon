import { Writable } from "node:stream";

const STDERR = 2;

/** A place where your code may talk. What it says goes to `to`, and nobody has to wait for that: not when `to` is slow, and not when whoever read it has left. Your code may also end it, and `to` stays open. */
export const createTalk = (to: Pick<NodeJS.WritableStream, "write">) => {
  const talk = new Writable({
    write: (said: Uint8Array, _encoding, goOn) => {
      to.write(said);
      goOn();
    },
  });

  // Whoever goes on talking behind the end is no problem of your code.
  talk.on("error", () => {});

  // A logger such as pino writes past it, and a child gets it by its number.
  return Object.assign(talk, { fd: STDERR });
};
