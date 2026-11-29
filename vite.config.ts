import { defineConfig } from "vite";
import { localMediaPlugin } from "./scripts/vite-local-media.ts";

export default defineConfig({
  // 相对路径让同一份构建产物可以部署在任意子路径（如 /<repo>/）或根路径下。
  base: "./",
  plugins: [localMediaPlugin()],
});
