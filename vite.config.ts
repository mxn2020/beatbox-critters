import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const cg = process.env.BUILD_TARGET === "cg";

export default defineConfig({
  base: "./",
  resolve: {
    alias: {
      "@bb/analytics": fileURLToPath(
        new URL(cg ? "./src/platform/analyticsCg.ts" : "./src/platform/analyticsHub.ts", import.meta.url),
      ),
    },
  },
  build: {
    target: "es2022",
    outDir: cg ? "dist-cg" : "dist",
    chunkSizeWarningLimit: 1600,
  },
});
