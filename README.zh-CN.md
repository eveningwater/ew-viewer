# ew-viewer / ew-auto-image

[English](./README.md) | 简体中文

图片预览相关的两个独立 npm 包，pnpm monorepo 管理。

| 包 | 说明 | 产物 |
| --- | --- | --- |
| [ew-viewer](./packages/viewer) | 图片预览：缩放、旋转、翻转、全屏、缩略图、自动轮播 | ESM / CJS / IIFE + d.ts |
| [ew-auto-image](./packages/auto-image) | 长图自动裁剪 + hover 跟随光标平移 | ESM / CJS / IIFE + d.ts |

两个包共用同一个 peer 依赖 `@ew-color-picker/utils@^2.0.18`：ESM/CJS 产物不内联它，已经用了 `ew-color-picker` 的项目会复用同一份；只有 IIFE 产物会内联。

## 目录结构

```
packages/viewer       # ew-viewer
packages/auto-image   # ew-auto-image
playground            # 本地联调 demo，不随包发布
docs                  # VitePress 文档站，介绍两个包的 API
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
pnpm docs       # 文档站，http://localhost:5173
pnpm docs:build # 构建文档站到 docs/.vitepress/dist
pnpm site:build # 同时构建文档站与 playground
pnpm test       # 两个包的单测
pnpm typecheck  # tsc --noEmit
pnpm build      # ESM/CJS + IIFE + d.ts + style.css
```

## 发布

```bash
pnpm test && pnpm build
pnpm release    # pnpm --filter "./packages/*" publish --access public
```

两个包版本同号推进，均从 `0.0.1` 开始；发布后打 git tag `v0.0.1`。更新记录见 [CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)。

## 约定

- 公共工具一律从 `@ew-color-picker/utils` 具名导入，禁止 `import *`；只有 `src/internal/` 允许放本地工具代码。
- 样式不做运行时注入，随包提供 `style.css`，由使用方静态引入。
- 生命周期收敛到实例级 `AbortController` + 定时器集合，`destroy()` 后不留监听和定时器。
