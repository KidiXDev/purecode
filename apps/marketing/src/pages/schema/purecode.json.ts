import type { APIRoute } from "astro";

import { buildPureCodeProjectFileJsonSchema } from "@purecode/shared/pureCodeProjectFile";

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(buildPureCodeProjectFileJsonSchema(), null, 2)}\n`, {
    headers: { "Content-Type": "application/json" },
  });
