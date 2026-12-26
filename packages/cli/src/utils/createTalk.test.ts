import { PassThrough, Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createTalk } from "src/utils/createTalk";
import { expect, test } from "vitest";

const LARGE = "x".repeat(100_000);

/** Since Node 26, `read` gives one piece at a time. */
const readAll = (from: PassThrough) => {
  const pieces: Buffer[] = [];
  let piece: unknown = from.read();

  while (Buffer.isBuffer(piece)) {
    pieces.push(piece);
    piece = from.read();
  }

  return Buffer.concat(pieces).toString();
};

test("hands on whatever your code says, at once and in order", () => {
  const to = new PassThrough();
  const talk = createTalk(to);

  talk.write("one ");
  talk.write(new TextEncoder().encode("two "));
  talk.write("dHdvLCB0aHJlZQ==", "base64");

  expect(readAll(to)).toBe("one two two, three");
});

test("whoever writes past it takes the number of stderr", () => {
  expect(createTalk(new PassThrough()).fd).toBe(2);
});

test("nobody is asked to wait for a slow reader, or for one who left", () => {
  const slow = new PassThrough({ highWaterMark: 1 });
  const closed = new PassThrough();

  closed.on("error", () => {});
  closed.destroy();

  for (const to of [slow, closed]) {
    expect(createTalk(to).write(LARGE)).toBe(true);
  }
});

test("code that ends it leaves the rest open, and may go on talking", async () => {
  const to = new PassThrough({ highWaterMark: LARGE.length * 2 });
  const talk = createTalk(to);

  await pipeline(Readable.from([LARGE]), talk);
  talk.write("too late");
  await new Promise(setImmediate);
  to.write("the report");

  expect(readAll(to)).toBe(`${LARGE}the report`);
});

test("code that ends it and goes on in the same breath breaks nothing", async () => {
  const to = new PassThrough();
  const talk = createTalk(to);

  talk.end("bye");
  talk.write("too late");
  await new Promise(setImmediate);

  expect(readAll(to)).toBe("bye");
});
