# ew-viewer / ew-auto-image

![npm ew-viewer](https://img.shields.io/npm/v/ew-viewer)
![npm ew-auto-image](https://img.shields.io/npm/v/ew-auto-image)
![npm downloads](https://img.shields.io/npm/dm/ew-viewer)
![license](https://img.shields.io/npm/l/ew-viewer)
![build](https://img.shields.io/github/actions/workflow/status/eveningwater/ew-viewer/ci.yml?branch=main)
![typescript](https://img.shields.io/badge/TypeScript-5-3178C6)
![stars](https://img.shields.io/github/stars/eveningwater/ew-viewer?style=social)

[English](./README.md) | 简体中文

两个原生 TypeScript 图片展示包，pnpm monorepo 管理。不依赖任何 UI 框架，也不内联运行时依赖：`ew-viewer` 提供完整的图片预览层，`ew-auto-image` 把长图 / 宽图裁剪进固定框并支持 hover 跟随平移。

**[在线 playground →](https://eveningwater.github.io/ew-viewer/playground/)** · **[文档 →](https://eveningwater.github.io/ew-viewer/zh/)** · **[更新日志](https://eveningwater.github.io/ew-viewer/zh/changelog.html)**

`ew-auto-image`：长图裁剪成 16:9，hover 时跟随光标二维平移

![ew-auto-image hover 跟随平移](./docs/public/demo-auto-image.gif)

`ew-viewer`：预览层，支持滚轮缩放、工具栏、缩略图与无缝轮播

![ew-viewer 预览层](./docs/public/demo-viewer.gif)

```bash
pnpm add ew-viewer ew-auto-image
```

当前版本：`0.0.2` · 更新记录见 [CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)

- 文档站（中文）：https://eveningwater.github.io/ew-viewer/zh/
- 文档站（英文）：https://eveningwater.github.io/ew-viewer/
- Playground：https://eveningwater.github.io/ew-viewer/playground/
- 仓库地址：https://github.com/eveningwater/ew-viewer
- 个人网站：https://www.eveningwater.com

## 特性

- **两个各司其职的包** —— `ew-viewer` 负责预览层，`ew-auto-image` 负责长图 / 宽图裁剪，可单独或一起使用
- **框架无关** —— 纯 DOM 实现，Vue、React、Svelte 或任何框架都能直接挂载
- **预览层交互** —— 滚轮缩放、工具栏缩放 / 旋转 / 翻转 / 全屏、缩略图、无缝滑动轮播，`zIndex` 可控
- **自动裁剪** —— `scale` 通过 `padding-bottom` 控制裁剪比例，任意比例都不变形
- **二维跟随平移** —— hover 时光标 x/y 分别映射到 `object-position` 的 x/y，画面不放大，底部进度条提示当前可见位置
- **不做样式注入** —— 每个包都单独产出 `style.css`，由使用方引入一次，对 CSP 友好
- **实例隔离** —— 同一容器可以放多个实例，互不覆盖
- **彻底销毁** —— `destroy()` 通过 `AbortController` 解绑监听并清理全部定时器
- **完整类型** —— TypeScript 编写并产出 `d.ts`，提供 ESM / CJS / IIFE 三种产物
- **共用一个 peer 依赖** —— `@ew-color-picker/utils`，已经用了 `ew-color-picker` 的项目自动复用同一份

## 包

| 包 | 职责 | 产物 |
| --- | --- | --- |
| [`ew-viewer`](./packages/viewer) | 图片预览：缩放、旋转、翻转、全屏、缩略图、无缝轮播 | ESM / CJS / IIFE + `d.ts` + `style.css` |
| [`ew-auto-image`](./packages/auto-image) | 长图 / 宽图裁剪 + hover 跟随光标平移 | ESM / CJS / IIFE + `d.ts` + `style.css` |

## 安装

```bash
pnpm add ew-viewer          # 图片预览层
pnpm add ew-auto-image      # 裁剪图 + hover 平移
```

两个包的 ESM / CJS 产物都不内联 `@ew-color-picker/utils`，因此它只会被安装一份，与 `ew-color-picker` 共用；只有 IIFE 产物会内联。

样式**不做**运行时注入，需要在项目里引入一次样式表：

```ts
import "ew-viewer/style.css";
import "ew-auto-image/style.css";
```

## 快速上手

### ew-viewer

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";

const viewer = new EWViewer({
  img: ["/a.png", "/b.png"],
  previewMode: "img",
  loop: true,
  interval: 5000,
});

viewer.viewImage(1); // 打开第二张图
viewer.close(); // 关闭并重置旋转 / 翻转
viewer.destroy(); // 解绑监听、清理定时器、移除节点
```

第一个参数也可以直接传字符串地址、`img` 元素或它们的数组：

```ts
new EWViewer("/a.png").viewImage();
new EWViewer(document.querySelector("img")!).viewImage();
new EWViewer([img1, img2]).viewImage();
```

#### 配置项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `img` | `string \| HTMLImageElement \| (string \| HTMLImageElement)[]` | - | 图片地址或元素 |
| `container` | `HTMLElement \| string` | `document.body` | 预览层的挂载容器 |
| `previewMode` | `'bg' \| 'img'` | `'bg'` | 用背景图还是 `<img>` 渲染 |
| `isClickOutside` | `boolean` | `true` | 点击遮罩是否关闭 |
| `showCloseBtn` | `boolean` | `true` | 显示关闭按钮 |
| `closeTime` | `number` | `200` | 打开 / 关闭动画延时（ms） |
| `zoomOnWheeling` | `boolean` | `true` | 是否支持滚轮缩放 |
| `autoSize` | `boolean` | `true` | 窗口尺寸变化时重新计算 |
| `minImageRatio` / `maxImageRatio` | `number` | `0.1` / `1` | 缩放比例范围 |
| `imageRatio` | `number` | `0.9` | 初始缩放比例 |
| `showToolBar` | `boolean` | `true` | 显示工具栏 |
| `currentImageIndex` | `number` | `0` | 初始图片下标 |
| `autoOpen` | `boolean` | `false` | 渲染后自动打开 |
| `loop` | `boolean` | `true` | 首尾循环，切图沿轨道滑动，两端衔接无跳帧 |
| `interval` | `number` | `5000` | 轮播间隔（ms） |
| `minRotate` / `maxRotate` | `number` | `-Infinity` / `Infinity` | 旋转角度限制 |
| `zoomInIcon` 等 13 个图标项 | `string` | 内置 SVG | 自定义图标 HTML |
| `zIndex` | `number` | `2000` | 预览层层级，也可用 `--ew-viewer-z-index` 变量覆盖 |

#### 方法

| 方法 | 说明 |
| --- | --- |
| `viewImage(index?)` | 打开预览层并定位到指定下标 |
| `open(time?)` | 显示预览层 |
| `close(time?)` | 关闭预览层并重置旋转 / 翻转 |
| `update()` | 使用最新的构造配置重建预览层 |
| `destroy()` | 完整销毁，可重复调用 |

### ew-auto-image

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";

new EWAutoImage(
  "/long.png",
  { scale: 16 / 9, alt: "长图" },
  document.querySelector(".host")!
);
```

构造签名为 `new EWAutoImage(url?, options?, container?)`，`container` 支持元素或选择器，默认挂到 `document.body`。同一容器可以创建多个实例，各自渲染自己的 `.ew-auto-image-item`。

```ts
const image = new EWAutoImage("/long.png", {}, ".host");
image.update("/wide.png", { scale: 4 / 3 });
image.destroy();
```

#### 配置项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | 裁剪比例（不是缩放倍数），决定裁剪框高度 |
| `alt` | `string` | `'图片加载中'` | 图片 `alt` |

#### 方法

| 方法 | 说明 |
| --- | --- |
| `update(url, options?)` | 更新图片地址与配置，并同步内部 `url` |
| `destroy()` | 解绑事件、清理定时器并移除节点 |

#### 行为说明

- `scale` 决定裁剪：展示框高度为 `width / scale`，图片以 `object-fit: cover` 填充。
- hover 时叠加一份完整图片并二维平移：光标 x/y 映射到 `object-position` 的 x/y，两个方向都跟随光标，框尺寸不变、图片不放大。
- 鼠标移出后延迟 100ms 隐藏，避免在子元素之间移动时闪烁。
- 底部进度条宽度等于纵向百分比，提示当前看到的是图片的哪一段。

### CDN

```html
<!-- ew-viewer -->
<link rel="stylesheet" href="https://unpkg.com/ew-viewer/dist/style.css" />
<script src="https://unpkg.com/ew-viewer/dist/index.iife.js"></script>
<script>
  new EWViewer({ img: ["/a.png", "/b.png"] }).viewImage();
</script>

<!-- ew-auto-image -->
<link rel="stylesheet" href="https://unpkg.com/ew-auto-image/dist/style.css" />
<script src="https://unpkg.com/ew-auto-image/dist/index.iife.js"></script>
<script>
  new EWAutoImage("/long.png", {}, document.querySelector(".host"));
</script>
```

IIFE 产物分别暴露 `EWViewer` 与 `EWAutoImage` 两个全局变量。

## 体积

JS 体积为发布的 ESM 产物；`@ew-color-picker/utils` 在 ESM / CJS 产物中是外部依赖，只有 IIFE 产物会内联。

| 包 | 产物 | 体积 | Gzip |
| --- | --- | --- | --- |
| `ew-viewer` | `dist/index.js` | 29.1 KB | **8.7 KB** |
| `ew-viewer` | `dist/style.css` | 3.2 KB | 1.0 KB |
| `ew-auto-image` | `dist/index.js` | 4.1 KB | **1.8 KB** |
| `ew-auto-image` | `dist/style.css` | 1.7 KB | 0.5 KB |

## peer 依赖

两个包都把 `@ew-color-picker/utils@^2.0.23` 声明为 peer 依赖，它提供 DOM 工具（`$`、`checkContainer`、`getRect`、支持 `{ signal }` 的 `on`）和 `createConsoleLogger`。npm 7+ / pnpm 8+ 会自动安装 peer 依赖；已经用了 `ew-color-picker` 的项目会共用同一份。

## 目录结构

```
packages/viewer       # ew-viewer
packages/auto-image   # ew-auto-image
playground            # 本地联调 demo，不随包发布
docs                  # VitePress 文档站（默认英文，中文在 /zh 下）
```

每个包内部：

```
src/index.ts        # 入口：默认导出 + 具名导出 + 类型
src/*.ts            # 组件实现
src/*.css           # 样式源文件（构建时复制为 dist/style.css）
src/internal/       # 仅有的本地工具：template.ts
src/__tests__/      # vitest + jsdom 单测
```

## 开发

```bash
pnpm install
pnpm dev        # playground，http://localhost:5273
pnpm docs       # 文档站（英文 /，中文 /zh）
pnpm docs:build # 构建文档站到 docs/.vitepress/dist
pnpm site:build # 同时构建文档站与 playground
pnpm test       # 两个包的单测
pnpm typecheck  # tsc --noEmit
pnpm build      # ESM/CJS + IIFE + d.ts + style.css
```

## 发布

两个包版本同号推进，从 `0.0.1` 开始。推送 `v*` tag 会触发 `.github/workflows/release.yml`，自动发布两个包到 npm 并创建 GitHub Release：

```bash
pnpm test && pnpm build
git tag v0.0.2 && git push origin v0.0.2
```

更新记录见 [CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)。文档站由 `.github/workflows/docs.yml` 在每次推送到 `main` 时自动部署。

## 约定

- 公共工具一律从 `@ew-color-picker/utils` 具名导入，禁止 `import *`；只有 `src/internal/` 允许放本地工具代码。
- 样式不做运行时注入，随包提供 `style.css`，由使用方静态引入。
- 生命周期收敛到实例级 `AbortController` + 定时器集合，`destroy()` 后不留监听和定时器。

## 许可证

MIT License

---

**作者**：eveningwater  
**仓库**：https://github.com/eveningwater/ew-viewer
