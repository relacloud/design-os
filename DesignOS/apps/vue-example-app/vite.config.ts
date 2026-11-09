import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { vue: fileURLToPath(new URL("./node_modules/vue", import.meta.url)) } },
  build: { outDir: "dist/site", emptyOutDir: true },
});
