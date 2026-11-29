import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

const entry = fileURLToPath(new URL("./src/index.ts", import.meta.url));
const cssSource = fileURLToPath(new URL("./src/auto-image.css", import.meta.url));
const cssTarget = fileURLToPath(new URL("./dist/style.css", import.meta.url));

export default defineConfig({
  build: {
    target: "es2020",
    sourcemap: true,
    lib: {
      entry,
      formats: ["es", "cjs"],
      fileName: (format) => (format === "es" ? "index.js" : "index.cjs"),
    },
    rollupOptions: {
      // utils 只有 CJS/UMD 产物，源码经 internal/utils.ts 默认导入适配后外部化，
      // 既能让 ESM 产物在 Node/SSR 可解析，也让使用方与 ew-color-picker 共用同一份
      external: ["@ew-color-picker/utils"],
      output: { exports: "named" },
    },
  },
  plugins: [
    dts({
      include: ["src"],
      exclude: ["src/__tests__/**", "src/iife.ts"],
      insertTypesEntry: true,
    }),
    {
      // 产出可静态引入的 dist/style.css（包内不做运行时注入）
      name: "ew-auto-image-copy-style",
      closeBundle() {
        copyFileSync(cssSource, cssTarget);
      },
    },
  ],
});
