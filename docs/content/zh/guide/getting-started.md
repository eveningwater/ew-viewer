---
title: 快速开始
---

两个包互相独立，按需安装即可。

## 安装

```bash
# 图片预览
pnpm add ew-viewer

# 长图自动裁剪
pnpm add ew-auto-image
```

两个包共用同一个 peer 依赖 `@ew-color-picker/utils`（npm 7+ / pnpm 8+ 会自动安装），不依赖任何 UI 框架。

## 引入样式

包**不会**在运行时注入样式，需要自己引入 CSS：

```ts
import "ew-viewer/style.css";
import "ew-auto-image/style.css";
```

样式由所有实例共享，每个文档引入一次即可；`destroy()` 不会移除样式。使用 IIFE 产物时改为通过 `<link>` 引入 `dist/style.css`。

## ew-viewer

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";

const viewer = new EWViewer({
  img: ["/a.png", "/b.png", "/c.png"],
  previewMode: "img",
});

// 打开第一张图
viewer.viewImage();
```

也可以直接传地址、`img` 元素或数组：

```ts
new EWViewer("/a.png").viewImage();
new EWViewer(document.querySelector("img")!).viewImage();
new EWViewer([img1, img2]).viewImage();
```

完整配置见 [ew-viewer API](/zh/packages/viewer)。

## ew-auto-image

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";

new EWAutoImage(
  "/long.png",
  { scale: 16 / 9, alt: "长图" },
  document.querySelector(".host")!
);
```

同一容器可以创建多个实例，各自渲染自己的节点，互不覆盖。

完整配置见 [ew-auto-image API](/zh/packages/auto-image)。

## CDN

```html
<link rel="stylesheet" href="https://unpkg.com/ew-viewer/dist/style.css" />
<script src="https://unpkg.com/ew-viewer/dist/index.iife.js"></script>
<script>
  new EWViewer("/a.png").viewImage();
</script>
```

```html
<link rel="stylesheet" href="https://unpkg.com/ew-auto-image/dist/style.css" />
<script src="https://unpkg.com/ew-auto-image/dist/index.iife.js"></script>
<script>
  new EWAutoImage("/long.png", {}, document.body);
</script>
```

IIFE 产物会内联 `@ew-color-picker/utils`，全局变量为 `EWViewer` 与 `EWAutoImage`。

## 源码与发布

包源码在 [ew-solid-ui](https://eveningwater.github.io/ew-solid-ui/)，本站由文档与 playground 仓库使用 [ew-solid-press](https://www.npmjs.com/package/ew-solid-press) 构建。

```bash
pnpm install
pnpm dev         # playground，http://localhost:5273
pnpm docs        # 本站文档
pnpm site:build  # 文档 + playground 输出到 docs/dist
```