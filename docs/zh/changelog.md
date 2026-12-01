# 更新日志

本项目的重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，两个包共享同一个版本号，遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

> 包源码已迁至 [`ew-solid-ui`](https://github.com/eveningwater/ew-solid-ui)，后续版本在该仓库发布。本页保留到 `0.0.2` 的历史记录。

## [0.0.2] - 2026-12-01

### ew-auto-image

#### 变更

- hover 改为在固定框内二维平移长图（光标 x/y 映射到 `object-position` 的 x/y），图片保持原比例不缩放。

#### 移除

- `direction` 选项。
- hover 时的变暗遮罩，只保留底部进度条。

### 依赖

- 两个包的 `@ew-color-picker/utils` peer 依赖升级到 `^2.0.23`。

## [0.0.1] - 2026-11-29

`ew-viewer` 与 `ew-auto-image` 首次公开发布，从旧的 `ewViewer` / `ewAutoImage` 插件拆分为独立 npm 包。

### ew-viewer

#### 新增

- `zIndex` 选项（也可用 `--ew-viewer-z-index`）；首尾带克隆位的无缝滑动轮播。
- ESM / CJS / IIFE 产物、`d.ts` 与独立 `style.css`。

#### 变更

- 样式不再运行时注入，需要引入 `ew-viewer/style.css`（或外链 `dist/style.css`），移除 `injectStyle` / `styleNonce`。
- `destroy()` 完整销毁监听与定时器。
- 图片一次性测量并按 index 对齐；同容器多实例互不影响。
- 切图改为轨道滑动，不再是淡入淡出。

#### 修复

- `update()` 不再让图片数组增长；乱序加载不再导致旋转/翻转错位。

### ew-auto-image

#### 新增

- `scale`、`alt`、`direction` 选项；ESM / CJS / IIFE 产物、`d.ts` 与独立 `style.css`。

#### 变更

- 样式不再运行时注入，需要引入 `ew-auto-image/style.css`（或外链 `dist/style.css`），移除 `injectStyle` / `styleNonce`。
- `update()` 同步内部 url；同容器所有长图都会渲染；hover 层改用 `display: block`。
- `destroy()` 解绑事件并清理 `mouseleave` 定时器。

#### 修复

- 同容器多实例不再互相覆盖，hover 放大层能可靠隐藏。

详细内容见各包 README 与仓库中的 `CHANGELOG.zh-CN.md`。
