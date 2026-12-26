import { check } from "src/check";

export default {
  fetch: () => new Response(check(Date.now()).join("\n")),
};
