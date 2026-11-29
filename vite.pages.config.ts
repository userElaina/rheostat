import { defineConfig } from "vite";
import { resolvePagesBase } from "./scripts/pages-base-path.ts";

export default defineConfig({
  base: resolvePagesBase(process.env.PAGES_BASE_PATH),
  build: {
    outDir: "dist-pages",
  },
});
