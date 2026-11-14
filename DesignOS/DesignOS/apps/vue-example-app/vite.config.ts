import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: { alias: { vue: fileURLToPath(new URL("./node_modules/vue", import.meta.url)) } },
  build: { outDir: "dist/site", emptyOutDir: true },
  server: { allowedHosts: [".us4.manus.computer", ".us5.manus.computer"] },
  preview: { allowedHosts: [".us4.manus.computer", ".us5.manus.computer"] },
});
