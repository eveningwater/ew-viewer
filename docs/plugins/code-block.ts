import type { DocsPlugin } from "ew-solid-press";

/** 代码块增强用到的静态资源，放在 public 下，dev 与构建产物共用同一份 */
const TAGS = (base: string): string[] => [
  `<link rel="stylesheet" href="${base}code-block.css" />`,
  `<script src="${base}code-block.js" defer></script>`,
];

/**
 * 代码块插件：构建期把样式与复制脚本注入到 <head>。
 * 资源本身放在 public 下，这里只负责引用，配置里不再出现大段内联字符串。
 */
export const codeBlockPlugin = (base: string): DocsPlugin => ({
  name: "ew-docs-code-block",
  transformHtml(html) {
    // 404 等页面也可能被多次处理，避免重复注入
    if (html.includes("code-block.css")) return html;
    const tags = TAGS(base)
      .map((tag) => `    ${tag}`)
      .join("\n");
    return html.replace("</head>", `${tags}\n  </head>`);
  },
});

/** 开发期的 HTML 外壳不经过 transformHtml，用 head 注入同样的标签 */
export const codeBlockHead = (base: string): string[] => TAGS(base);