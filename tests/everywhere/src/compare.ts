type Question = { asked: string; right: string; answer: () => string };

/** One line for all of these questions. It starts with NO when one of the answers is wrong. */
export const compare = (name: string, questions: Question[]) => {
  const wrong = questions.flatMap(({ asked, right, answer }) => {
    try {
      const given = answer();

      if (given === right) {
        return [];
      }

      return [`${asked} is ${right}, and it says ${given}`];
    } catch (error) {
      return [`${asked} throws ${error}`];
    }
  });

  const count = `${name}: ${questions.length} asked, ${wrong.length} wrong`;

  if (wrong.length === 0) {
    return `ok  ${count}`;
  }

  return `NO  ${count}. ${wrong.slice(0, 3).join(" | ")}`;
};
