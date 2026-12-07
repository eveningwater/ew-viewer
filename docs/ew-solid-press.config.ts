import { defineDocsConfig } from "ew-solid-press";
import type { NavItem, SidebarItem } from "ew-solid-press";
import { codeBlockHead, codeBlockPlugin } from "./plugins/code-block";

/** SidebarConfig 没有从包根导出，这里按同样结构声明 */
type Sidebar = Record<string, SidebarItem[]>;

/** 部署到子路径时（如 GitHub Pages 的 /ew-viewer/）由 CI 通过 SITE_BASE 传入 */
const base = (process.env.SITE_BASE || "/").replace(/\/*$/, "/");

/** playground 是站点下的静态子目录，用绝对地址避免被语言前缀改写 */
const playgroundUrl = "https://eveningwater.github.io/ew-viewer/playground/";

/** 开发期 HTML 外壳不走插件的 transformHtml，由 scripts.dev 打标后改用 head 注入 */
const isDev = process.env.EW_DOCS_DEV === "1";

/** 友情链接：顶部导航下拉与页脚「友情链接」共用一份配置 */
const friendLinks = [
  { text: "ew-solid-ui", link: "https://eveningwater.github.io/ew-solid-ui/" },
  { text: "ew-color-picker", link: "https://eveningwater.github.io/ew-color-picker/" },
  { text: "ew-solid-press", link: "https://www.npmjs.com/package/ew-solid-press" },
];

const enNav: NavItem[] = [
  { text: "Guide", link: "/guide/getting-started" },
  { text: "ew-viewer", link: "/packages/viewer" },
  { text: "ew-auto-image", link: "/packages/auto-image" },
  { text: "Changelog", link: "/changelog" },
  { text: "Playground", link: playgroundUrl, target: "_blank" },
  {
    text: "Links",
    items: friendLinks.map((item) => ({ ...item, target: "_blank", rel: "noreferrer" })),
  },
];

const zhNav: NavItem[] = [
  { text: "指南", link: "/zh/guide/getting-started" },
  { text: "ew-viewer", link: "/zh/packages/viewer" },
  { text: "ew-auto-image", link: "/zh/packages/auto-image" },
  { text: "更新日志", link: "/zh/changelog" },
  { text: "Playground", link: playgroundUrl, target: "_blank" },
  {
    text: "友情链接",
    items: friendLinks.map((item) => ({ ...item, target: "_blank", rel: "noreferrer" })),
  },
];

const enSidebar: Sidebar = {
  "/": [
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
  ],
};

const zhSidebar: Sidebar = {
  "/": [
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
  ],
};

export default defineDocsConfig({
  title: "ew-viewer / ew-auto-image",
  description:
    "Image preview and long-image auto cropping — two lightweight image display packages",
  base,
  siteUrl: "https://eveningwater.github.io/ew-viewer",
  cleanUrls: true,
  head: isDev ? codeBlockHead(base) : [],
  plugins: [codeBlockPlugin(base)],
  markdown: {
    theme: { light: "vitesse-light", dark: "vitesse-dark" },
  },
  locales: {
    root: {
      label: "English",
      lang: "en",
      dir: "en",
      themeConfig: { nav: enNav, sidebar: enSidebar },
    },
    zh: {
      label: "简体中文",
      lang: "zh-CN",
      dir: "zh",
      base: "/zh/",
      themeConfig: {
        nav: zhNav,
        sidebar: zhSidebar,
        footer: {
          message: "MIT Licensed",
          copyright: "ew-viewer / ew-auto-image",
          links: friendLinks,
        },
      },
    },
  },
  themeConfig: {
    nav: enNav,
    sidebar: enSidebar,
    socialLinks: [{ icon: "github", link: "https://github.com/eveningwater/ew-viewer" }],
    outline: { level: [2, 3], label: "On this page" },
    footer: {
      message: "MIT Licensed",
      copyright: "ew-viewer / ew-auto-image",
      links: friendLinks,
    },
  },
});