/** What each of the `Questions` is answered with. */
export type Answers = {
  today: string;
  at: Date | number;
  next: Date | number;
  nextOn: Date | number;
  isQuiet: boolean;
  quiet: Date | number | null;
};
