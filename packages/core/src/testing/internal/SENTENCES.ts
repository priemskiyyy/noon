import type { Questions } from "src/types/Questions";

type Sentences = {
  [Target in keyof Questions]: (
    question: Questions[Target],
    right: string,
  ) => string;
};

/** Each question with its answer, in words. */
export const SENTENCES: Sentences = {
  today: ({ zone, now }, right) =>
    `In ${zone} at ${now.toISOString()} it is ${right}`,
  at: ({ zone, day, clock }, right) =>
    `In ${zone} it is "${clock}" on ${day} at ${right}`,
  next: ({ zone, now, clock }, right) =>
    `In ${zone} at ${now.toISOString()} the next "${clock}" is ${right}`,
  nextOn: ({ zone, now, clock, on }, right) =>
    `In ${zone} at ${now.toISOString()} the next "${clock}" on a ${on} is ${right}`,
  isQuiet: ({ zone, now, from, until }, right) =>
    `In ${zone} at ${now.toISOString()}, quiet from "${from}" until "${until}" is ${right}`,
  quiet: ({ zone, now, from, until }, right) => {
    const hours = `quiet from "${from}" until "${until}"`;
    const where = `In ${zone} at ${now.toISOString()}`;

    if (right === "null") {
      return `${where}, with ${hours}, it is not quiet`;
    }

    return `${where}, ${hours} ends at ${right}`;
  },
};
