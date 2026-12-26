/** Much code about dates moves the one it was given, and the next question needs it too. */
export const copy = <Question extends { zone: string } | { now: Date }>(
  question: Question,
): Question => {
  if ("now" in question) {
    return { ...question, now: new Date(question.now) };
  }

  return { ...question };
};
