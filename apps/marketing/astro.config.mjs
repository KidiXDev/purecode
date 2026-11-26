import { defineConfig } from "astro/config";

delete process.env.VP_RUN_NODE_CLIENT_PATH;

export default defineConfig({
  server: { port: Number(process.env.PORT ?? 4173) },
});
