import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { react: fileURLToPath(new URL("./node_modules/react", import.meta.url)) } },
  build: { outDir: "dist/site", emptyOutDir: true },
});
