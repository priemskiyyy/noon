import { ms } from "@priemskiyyy/noon";
import type { Duration } from "@priemskiyyy/noon";

export const getPatience = (patience: Duration = "5s") => ms(patience);
