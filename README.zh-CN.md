# ew-viewer / ew-auto-image · 文档与 playground

![npm ew-viewer](https://img.shields.io/npm/v/ew-viewer)
![npm ew-auto-image](https://img.shields.io/npm/v/ew-auto-image)
![license](https://img.shields.io/npm/l/ew-viewer)
![docs](https://img.shields.io/github/actions/workflow/status/eveningwater/ew-viewer/docs.yml?branch=main&label=deploy)

[English](./README.md) | 简体中文

本仓库只保留两个原生 TypeScript 图片包的**文档站与 playground**。包源码已迁至 [`ew-solid-ui`](https://github.com/eveningwater/ew-solid-ui)，npm 包名与 API 保持不变。

**[文档站](https://eveningwater.github.io/ew-viewer/zh/)** · **[Playground](https://eveningwater.github.io/ew-viewer/playground/)** · **[English docs](https://eveningwater.github.io/ew-viewer/)**

| 包 | 作用 |
| --- | --- |
| [`ew-viewer`](https://www.npmjs.com/package/ew-viewer) | 图片预览层：滚轮缩放、旋转、翻转、全屏、缩略图、无缝轮播 |
| [`ew-auto-image`](https://www.npmjs.com/package/ew-auto-image) | 长图 / 宽图裁剪进固定框，hover 时二维跟随光标平移 |

`ew-auto-image`：长图裁剪成 16:9，hover 时跟随光标平移

![ew-auto-image hover 跟随平移](./docs/public/demo-auto-image.gif)

`ew-viewer`：预览层，支持滚轮缩放、工具栏、缩略图与无缝轮播

![ew-viewer 预览层](./docs/public/demo-viewer.gif)

## 使用

```bash
pnpm add ew-viewer ew-auto-image
```

```ts
import EWViewer from "ew-viewer";
import EWAutoImage from "ew-auto-image";
import "ew-viewer/style.css";
import "ew-auto-image/style.css";

new EWViewer({ img: ["/a.png", "/b.png"], loop: true }).viewImage(0);
new EWAutoImage("/long.png", { scale: 16 / 9 }, ".host");
```

完整的配置项、方法与行为说明见文档站：

- [ew-viewer API](https://eveningwater.github.io/ew-viewer/zh/packages/viewer.html)
- [ew-auto-image API](https://eveningwater.github.io/ew-viewer/zh/packages/auto-image.html)
- [快速开始](https://eveningwater.github.io/ew-viewer/zh/guide/getting-started.html)
- [更新日志](https://eveningwater.github.io/ew-viewer/zh/changelog.html)

## 目录结构

```
docs/                       # ew-solid-press 文档站：英文在 /，中文在 /zh
  ew-solid-press.config.ts  # 导航、侧边栏、页脚与友情链接配置
  content/en, content/zh    # 各语言的 markdown 页面
  demos/                    # Solid 示例组件，用 <Demo name="..." /> 嵌入
  public/                   # 演示动图与静态图片
playground/                 # 独立的 Vite demo，构建后并入文档站
```

文档站使用 [`ew-solid-press`](https://www.npmjs.com/package/ew-solid-press)（最新 beta）构建，导航与页脚都带**友情链接**，指向 `ew-solid-ui`、`ew-color-picker`、`ew-solid-press`。

`playground` 与 `docs` 都安装 npm 上**已发布**的 `ew-viewer` / `ew-auto-image`，因此站点展示的始终是最新版本。想预览还未发布的本地改动，可以从 `ew-solid-ui` 里 `pnpm link`，或临时在 `playground/vite.config.ts` 里加 `resolve.alias`。

## 开发

```bash
pnpm install
pnpm dev         # playground，http://localhost:5273
pnpm docs        # 文档站 dev server
pnpm docs:build  # ew-solid-press 构建
pnpm site:build  # 文档站 + playground 输出到 docs/dist
```

## 部署

`.github/workflows/docs.yml` 在每次推送到 `main` 时执行 `pnpm site:build`，并把 `docs/dist` 发布到 GitHub Pages。使用自定义域名时把仓库变量 `SITE_BASE` 设为 `/`；项目站点默认 `/<repo>/`。

包的发布流程在 [`ew-solid-ui`](https://github.com/eveningwater/ew-solid-ui) 中进行。

## 许可证

MIT License

---

**作者**：eveningwater  
**文档站**：https://eveningwater.github.io/ew-viewer/zh/