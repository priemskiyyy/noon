import { findWall } from "src/utils/internal/findWall";

// Every zone is a `string`, so for TypeScript a `string` that is no zone would be `never`, and nobody could show it.
export function isZone(value: string): boolean;
export function isZone(value: unknown): value is string;

export function isZone(value: unknown) {
  return findWall(value) !== null;
}
