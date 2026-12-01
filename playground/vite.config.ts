import { defineConfig } from "vite";

/** 部署到子路径时（如 GitHub Pages 的 /ew-viewer/）由 CI 通过 SITE_BASE 传入 */
const siteBase = (process.env.SITE_BASE || "/").replace(/\/*$/, "/");

export default defineConfig(({ command }) => ({
  // 构建文档站所用的 playground 需要带上站点前缀，dev 仍从根路径访问
  base: command === "build" ? `${siteBase}playground/` : "/",
  server: {
    port: 5273,
    open: false,
  },
}));