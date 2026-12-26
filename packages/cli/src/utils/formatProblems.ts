import { count } from "src/utils/count";

export const formatProblems = (problems: string[]) => {
  if (problems.length === 0) {
    return "No problem was found.";
  }

  const all = problems.map(
    (problem) => `  ${problem.replaceAll("\n", "\n  ")}`,
  );

  return [`${count(problems.length, "problem")}:`, "", ...all].join("\n");
};
