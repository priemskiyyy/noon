import type { Day } from "src/types/Day";
import { readDay } from "src/utils/internal/readDay";

export const isDay = (value: unknown): value is Day => readDay(value) !== null;
