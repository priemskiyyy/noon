import { statSync } from "node:fs";
import type { ResolveHookSync } from "node:module";
import { pathToFileURL } from "node:url";

const isFile = (url: URL) =>
  statSync(url, { throwIfNoEntry: false })?.isFile() === true;

/** The TypeScript file that a bundler would find here: without its ending, as a folder, or behind the `.js` that it will be. */
const findFile = (specifier: string, from: string) =>
  [".ts", ".tsx"]
    .flatMap((ending) => [
      `${specifier}${ending}`,
      `${specifier}/index${ending}`,
      specifier.replace(/\.js$/, ending),
    ])
    .map((one) => new URL(one, from))
    .find(isFile)?.href;

/**
 * Loads an app that was written for a bundler, and that Node alone would not find its way through.
 *
 * Node looks first, so whatever it can load is loaded as always, with all the packages. What is no relative import and no package is looked for in `folder`, as with `"src/*": ["./src/*"]` in a `tsconfig.json`.
 */
export const createResolve = (folder: string): ResolveHookSync => {
  const root = `${pathToFileURL(folder).href}/`;

  const findAgain = (specifier: string, parentURL = "") => {
    if (!/^\.{1,2}\//.test(specifier)) {
      return findFile(`./${specifier}`, root);
    }

    if (!parentURL.startsWith("file:")) {
      return undefined;
    }

    return findFile(specifier, parentURL);
  };

  return (specifier, context, next) => {
    try {
      return next(specifier, context);
    } catch (error) {
      const url = findAgain(specifier, context.parentURL);

      if (url === undefined) {
        throw error;
      }

      // Not through Node once more, as a `require` takes no such address.
      return { url, shortCircuit: true };
    }
  };
};
