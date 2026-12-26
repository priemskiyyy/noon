import { createTraveller } from "src/testing/createTraveller";
import { expect, test } from "vitest";

const createAda = () =>
  createTraveller({
    zone: "Europe/Berlin",
    day: "2026-12-25",
    clock: "22:00",
  });

test("stands still until somebody moves the time", () => {
  const ada = createAda();

  expect(new Date(ada.now()).toISOString()).toBe("2026-12-25T21:00:00.000Z");
  expect(ada.zone()).toBe("Europe/Berlin");
  expect(ada.here().today()).toBe("2026-12-25");

  ada.wait("2h");
  expect(new Date(ada.now()).toISOString()).toBe("2026-12-25T23:00:00.000Z");
  expect(ada.here().today()).toBe("2026-12-26");
});

test("waits until a time, and always for the next one", () => {
  const ada = createAda();

  ada.waitUntil("22:00");
  expect(new Date(ada.now()).toISOString()).toBe("2026-12-26T21:00:00.000Z");
  ada.waitUntil("08:00");
  expect(new Date(ada.now()).toISOString()).toBe("2026-12-27T07:00:00.000Z");
});

test("flies, and a flight takes its time", () => {
  const ada = createAda();
  const { visit } = ada.here().visit(null);

  ada.fly("America/New_York", "9h");
  expect(new Date(ada.now()).toISOString()).toBe("2026-12-26T06:00:00.000Z");
  expect(ada.zone()).toBe("America/New_York");
  expect(ada.here().today()).toBe("2026-12-26");
  expect(ada.here().visit(visit).kind).toBe("next");
});

test("a flight to nowhere is refused, and nobody has moved", () => {
  const ada = createAda();

  expect(() => ada.fly("Atlantis", "9h")).toThrow(
    '"Atlantis" is not a time zone.',
  );
  expect(() => ada.wait("-1h")).toThrow('"-1h" is not a duration.');
  expect(new Date(ada.now()).toISOString()).toBe("2026-12-25T21:00:00.000Z");
  expect(ada.zone()).toBe("Europe/Berlin");
});
