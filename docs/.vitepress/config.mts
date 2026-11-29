import { fileURLToPath } from "node:url";
import { defineConfig } from "vitepress";
import type { DefaultTheme } from "vitepress";

/** 把 packages 下的源码路径解析为绝对路径，供在线示例直接引用工作区代码 */
const packageEntry = (path: string) =>
  fileURLToPath(new URL(`../../packages/${path}`, import.meta.url));

const socialLinks = [
  { icon: "github", link: "https://github.com/eveningwater/ew-viewer" },
] as DefaultTheme.SocialLink[];

const enNav: DefaultTheme.NavItem[] = [
  { text: "Guide", link: "/guide/getting-started" },
  { text: "ew-viewer", link: "/packages/viewer" },
  { text: "ew-auto-image", link: "/packages/auto-image" },
  { text: "Changelog", link: "/changelog" },
  { text: "Playground", link: "/playground/", target: "_blank" },
];

const enSidebar: DefaultTheme.Sidebar = [
  {
    text: "Guide",
    items: [
      { text: "Getting started", link: "/guide/getting-started" },
      { text: "Changelog", link: "/changelog" },
    ],
  },
  {
    text: "API",
    items: [
      { text: "ew-viewer", link: "/packages/viewer" },
      { text: "ew-auto-image", link: "/packages/auto-image" },
    ],
  },
];

const zhNav: DefaultTheme.NavItem[] = [
  { text: "指南", link: "/zh/guide/getting-started" },
  { text: "ew-viewer", link: "/zh/packages/viewer" },
  { text: "ew-auto-image", link: "/zh/packages/auto-image" },
  { text: "更新日志", link: "/zh/changelog" },
  { text: "Playground", link: "/playground/", target: "_blank" },
];

const zhSidebar: DefaultTheme.Sidebar = [
  {
    text: "指南",
    items: [
      { text: "快速开始", link: "/zh/guide/getting-started" },
      { text: "更新日志", link: "/zh/changelog" },
    ],
  },
  {
    text: "API",
    items: [
      { text: "ew-viewer", link: "/zh/packages/viewer" },
      { text: "ew-auto-image", link: "/zh/packages/auto-image" },
    ],
  },
];

export default defineConfig({
  lang: "en",
  // 部署到子路径时由 CI 通过 SITE_BASE 传入，例如 /ew-viewer/
  base: (process.env.SITE_BASE || "/").replace(/\/*$/, "/"),
  title: "ew-viewer",
  description:
    "Image preview and long-image auto cropping — two lightweight image display packages",
  themeConfig: {
    nav: enNav,
    sidebar: enSidebar,
    socialLinks,
    search: { provider: "local" },
    outline: { level: [2, 3] },
    footer: {
      message: "MIT License",
      copyright: "ew-viewer / ew-auto-image",
    },
  },
  locales: {
    root: { label: "English", lang: "en" },
    zh: {
      label: "简体中文",
      lang: "zh-CN",
      title: "ew-viewer",
      description: "图片预览与长图自动裁剪，两个轻量的图片展示包",
      themeConfig: {
        nav: zhNav,
        sidebar: zhSidebar,
        socialLinks,
        search: { provider: "local" },
        outline: { level: [2, 3] },
        footer: {
          message: "MIT License",
          copyright: "ew-viewer / ew-auto-image",
        },
      },
    },
  },
  vite: {
    resolve: {
      alias: {
        "ew-viewer": packageEntry("viewer/src/index.ts"),
        "ew-auto-image": packageEntry("auto-image/src/index.ts"),
      },
    },
  },
});
