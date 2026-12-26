import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/noon.ts"],
  format: ["esm"],
  target: "es2022",
  platform: "node",
  // The package is ESM by its type, so `bin` names a plain .js file.
  fixedExtension: false,
  // Nobody imports a command, so it has no declarations, and no maps into files that are not shipped.
  dts: false,
  sourcemap: false,
  clean: true,
});
