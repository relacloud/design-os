import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { react: fileURLToPath(new URL("./node_modules/react", import.meta.url)) } },
  build: { outDir: "dist/site", emptyOutDir: true },
  server: { allowedHosts: [".us4.manus.computer", ".us5.manus.computer"] },
  preview: { allowedHosts: [".us4.manus.computer", ".us5.manus.computer"] },
});
