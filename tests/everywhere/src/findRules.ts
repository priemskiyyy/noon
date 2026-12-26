import { answer } from "src/answer";
import sample from "src/sample.rows.json";

const ask = (question: string) => {
  try {
    return answer(question);
  } catch (error) {
    return `${error}`;
  }
};

/** Which version of the time zones this engine has. An old one is no mistake of Noon, but the answers have to be those of one version, and not a mixture. */
export const findRules = () => {
  const { moved, versions } = sample;

  const given = moved.map(({ question, answers }) => ({
    question,
    answers,
    mine: ask(question),
  }));

  const wrong = versions.map((version, index) => {
    const others = given.filter(({ answers, mine }) => {
      const known = answers.filter(
        ([since = ""]) => versions.indexOf(since) <= index,
      );

      return known.at(-1)?.[1] !== mine;
    });

    return { version, others };
  });

  const fitting = wrong.flatMap(({ version, others }) => {
    if (others.length > 0) {
      return [];
    }

    return [version];
  });

  const count = `the rules of one version: ${moved.length} asked`;

  if (fitting.length > 0) {
    return `ok  ${count}, all as in ${fitting.join(", ")}`;
  }

  const [closest] = wrong.sort(
    (one, other) => one.others.length - other.others.length,
  );

  const examples = closest?.others
    .slice(0, 3)
    .map(({ question, mine }) => `${question} says ${mine}`)
    .join(" | ");

  return `NO  ${count}, and none fits. ${closest?.version} is closest, with ${closest?.others.length} different: ${examples}`;
};
