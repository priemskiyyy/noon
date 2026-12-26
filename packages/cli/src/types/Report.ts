export type Report = {
  /** For people. */
  text: string;
  /** For a program. */
  data: object;
  /** Whatever is not as it should be, one sentence each, where the command looked for that. */
  problems?: string[];
};
