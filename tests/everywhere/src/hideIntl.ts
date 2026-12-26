/** Asks something as on an engine that has no `Intl.DateTimeFormat`. */
export const hideIntl = (ask: () => string) => {
  const { DateTimeFormat } = Intl;

  const set = (value: unknown) =>
    Object.defineProperty(Intl, "DateTimeFormat", {
      value,
      configurable: true,
      writable: true,
    });

  set(undefined);

  try {
    return ask();
  } finally {
    set(DateTimeFormat);
  }
};
