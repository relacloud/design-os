import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: "dist/site", emptyOutDir: true },
  server: {
    allowedHosts: [".us4.manus.computer", ".us5.manus.computer"],
  },
});
