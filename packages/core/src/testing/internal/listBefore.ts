/** What stands before `value` in the list, or all of it. Whoever only takes these comes to an end. */
export const listBefore = <Each>(list: Each[], value: Each) => {
  const index = list.indexOf(value);

  if (index < 0) {
    return list;
  }

  return list.slice(0, index);
};
