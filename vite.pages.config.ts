import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  base: process.env["VITE_BASE_PATH"] ?? "/ResumeAI/",
  plugins: [tailwindcss(), viteReact(), tsConfigPaths()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
