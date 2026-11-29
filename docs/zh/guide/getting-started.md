# 快速开始

两个包彼此独立，可以单独安装使用。

## 安装

```bash
# 图片预览
pnpm add ew-viewer

# 长图自动裁剪
pnpm add ew-auto-image
```

两个包共用一个 peer 依赖 `@ew-color-picker/utils`（npm 7+ / pnpm 8+ 会自动安装），也不需要引入 UI 框架。

## 引入样式

包内**不做运行时样式注入**，需要自己引入一份 CSS：

```ts
import "ew-viewer/style.css";
import "ew-auto-image/style.css";
```

样式只在文档中引入一次，多实例共享，`destroy()` 不会移除它。使用 IIFE 产物时通过 `<link>` 引入 `dist/style.css`。

## ew-viewer

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";

const viewer = new EWViewer({
  img: ["/a.png", "/b.png", "/c.png"],
  previewMode: "img",
});

// 打开第 0 张
viewer.viewImage();
```

也可以直接传地址、`img` 元素或数组：

```ts
new EWViewer("/a.png").viewImage();
new EWViewer(document.querySelector("img")!).viewImage();
new EWViewer([img1, img2]).viewImage();
```

更多配置见 [ew-viewer API](/zh/packages/viewer)。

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

更多配置见 [ew-auto-image API](/zh/packages/auto-image)。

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

IIFE 产物已内联 `@ew-color-picker/utils`，全局变量分别是 `EWViewer` 与 `EWAutoImage`。

## 本地开发

```bash
pnpm install
pnpm dev        # playground，http://localhost:5273
pnpm docs       # 本站文档，http://localhost:5173
pnpm test       # 两个包的单测
pnpm typecheck  # tsc --noEmit
pnpm build      # ESM / CJS / IIFE + d.ts + style.css
```
