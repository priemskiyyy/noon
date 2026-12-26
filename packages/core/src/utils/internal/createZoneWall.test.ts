import { OLDER_NAMES } from "src/utils/constants/OLDER_NAMES";
import { createZoneWall } from "src/utils/internal/createZoneWall";
import { afterEach, expect, test, vi } from "vitest";

const { DateTimeFormat } = Intl;

/** An engine from before 2016, as in an old phone. */
const forgetNewNames = () => {
  vi.spyOn(Intl, "DateTimeFormat").mockImplementation(
    function format(locales, options) {
      if (OLDER_NAMES.has(options?.timeZone ?? "")) {
        throw new RangeError(`Invalid time zone specified`);
      }

      return new DateTimeFormat(locales, options);
    },
  );
};

afterEach(() => {
  vi.restoreAllMocks();
});

test.each([...OLDER_NAMES])(
  "%s is known to an old engine as %s",
  (name, older) => {
    // Every five days from 2010 to 2030.
    const moments = Array.from(
      { length: 1_461 },
      (_, index) => Date.UTC(2010, 0) + index * 5 * 86_400_000,
    );

    const right = moments.map((moment) => createZoneWall(name)?.(moment));

    expect(moments.map((moment) => createZoneWall(older)?.(moment))).toEqual(
      right,
    );

    forgetNewNames();

    expect(() => Intl.DateTimeFormat("en", { timeZone: name })).toThrow();
    expect(moments.map((moment) => createZoneWall(name)?.(moment))).toEqual(
      right,
    );
  },
);

test("a zone with rules of its own has no older name", () => {
  // Before 2022 it had the clocks of Ojinaga, and now it has others.
  expect(OLDER_NAMES.has("America/Ciudad_Juarez")).toBe(false);
  expect(createZoneWall("America/Atlantis")).toBeNull();
});
