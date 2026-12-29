import { defineConfig } from "tsdown";

// How a library takes Noon in, so that whoever installs it needs no Noon. `scripts/verify-packages.mjs` builds this with a Noon that was packed and installed, and looks into what comes out.
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "es2022",
  platform: "neutral",
  dts: true,
  unbundle: true,
  clean: true,
  sourcemap: true,
  // Any other package that gets in would be a mistake, and fails the build.
  deps: { onlyBundle: ["@priemskiyyy/noon"] },
  // Its license has to go along with every copy.
  copy: [{ from: "node_modules/@priemskiyyy/noon/LICENSE", to: "dist/noon" }],
  outputOptions: {
    // Without this it would lie in `dist/node_modules/.pnpm/@priemskiyyy_noon@0.1.0/node_modules/…`.
    entryFileNames: ({ name }) =>
      `${name.replace(/^node_modules\/.*\/noon\/dist\//, "noon/")}.js`,
  },
});
