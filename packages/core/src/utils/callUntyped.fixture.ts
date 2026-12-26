/** Calls something as code without types does, with whatever a form or a database gave it. */
export const callUntyped = (
  call: (...given: never[]) => unknown,
  ...given: unknown[]
): unknown => Reflect.apply(call, undefined, given);
