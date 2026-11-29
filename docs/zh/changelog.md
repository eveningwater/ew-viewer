# 更新日志

本项目的重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，两个包共享同一个版本号，遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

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
