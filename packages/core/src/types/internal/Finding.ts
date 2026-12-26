import type { Mistake } from "src/types/internal/Mistake";

/** What was asked, and what was wrong about the answer. */
export type Finding<Case> = { found: Case; mistake: Mistake };
