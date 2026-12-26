import { is } from "@priemskiyyy/noon";
import { readWord } from "src/utils/readWord";

export const readZone = (word: string | undefined) =>
  readWord(word, is.zone, { what: "time zone", example: "Europe/Berlin" });
