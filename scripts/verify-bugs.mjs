import { listMovedBugs } from "./listMovedBugs.mjs";
import { mutants } from "./mutants.mjs";

// To plant all of them takes minutes, and this no second.
const moved = listMovedBugs();

if (moved.length > 0) {
  console.error(moved.join("\n"));
  process.exit(1);
}

console.log(`${mutants.length} bugs can be planted.`);
