/** `1 part` and `1,200 parts`. */
export const count = (amount: number, one: string) => {
  if (amount === 1) {
    return `1 ${one}`;
  }

  return `${amount.toLocaleString("en")} ${one}s`;
};
