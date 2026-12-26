import { check } from "src/check";

Object.assign(globalThis, { lines: check(Date.now()) });
