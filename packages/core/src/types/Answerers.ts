import type { Answerer } from "src/types/Answerer";
import type { Questions } from "src/types/Questions";

/** Your answers to the questions, each of them if you have it. */
export type Answerers = { [Target in keyof Questions]?: Answerer<Target> };
