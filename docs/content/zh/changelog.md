---
title: 更新日志
---

本项目的重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，两个包共享同一个版本号，遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

> 包源码已迁至 [ew-solid-ui](https://eveningwater.github.io/ew-solid-ui/)，后续版本在该仓库发布。本页保留已发布包的历史记录。

## ew-viewer 0.0.3 - 2026-12-07

### 修复

- 点击图片周围的空白可以关闭查看器：铺满内容区的图片框不再参与命中，图片本身仍可点击且不会触发关闭。
- 图片地址在进入模板前统一转义，`bg` 模式改由 CSSOM 设置 `background-image`，标题改用 `textContent` 渲染，构造过的图片地址或文件名无法注入属性或节点。

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.26`。

## 0.0.2 - 2026-12-01

### ew-auto-image

#### 变更

- hover 改为在固定框内二维平移图片（光标 x/y 映射到 `object-position` 的 x/y），图片保持原比例不缩放。

#### 移除

- `direction` 选项。
- hover 时的变暗遮罩，只保留底部进度条。

### 依赖

- 两个包的 `@ew-color-picker/utils` peer 依赖升级到 `^2.0.23`。

## 0.0.1 - 2026-11-29

`ew-viewer` 与 `ew-auto-image` 首次公开发布，从旧的 `ewViewer` / `ewAutoImage` 插件拆分为独立 npm 包。

### ew-viewer

#### 新增

- `zIndex` 选项，控制预览层层级；也可通过 CSS 变量 `--ew-viewer-z-index` 覆盖。
- 无缝滑动轮播：图片放在 flex 轨道上，首尾各有一个克隆位，循环时不会跳帧。

#### 变更

- 样式不再运行时注入，需要自行引入 `ew-viewer/style.css`（或外链 `dist/style.css`），移除 `injectStyle` / `styleNonce`。
- `destroy()` 语义变为完整销毁：解绑 `window` 监听并清空全部定时器。
- 图片测量改为一次性加载并按**下标**对齐，乱序加载不再导致尺寸或旋转错位。
- 同容器多实例不再互相覆盖，事件判定改用 `data-ew-role` 而非 className 匹配。
- 翻转简化为 toggle，视觉行为与旧版一致。
- 切图改为沿轨道滑动过渡，不再是淡入淡出。

#### 修复

- `update()` 不再让图片数组无限增长。
- 乱序加载时旋转/翻转状态不再串到其他图片。

### ew-auto-image

#### 新增

- `scale`、`alt`、`direction` 三个选项，并导出为公开类型。
- ESM / CJS / IIFE 三种产物 + `d.ts`，样式单独输出为 `style.css`。

#### 变更

- 样式不再运行时注入，需要自行引入 `ew-auto-image/style.css`（或外链 `dist/style.css`），移除 `injectStyle` / `styleNonce`。
- `update()` 会同步内部 `url`，后续渲染不再使用旧地址。
- 同容器内所有长图都会渲染，不再因为已存在 `.ew-auto-image-item` 而跳过。
- hover 层 `display` 从 `initial` 改为 `block`，`div` 不会被当成 inline。
- `destroy()` 会一并解绑事件并清理 `mouseleave` 的延时定时器。

#### 修复

- 同容器多实例不再互相覆盖节点。
- 鼠标移出后 hover 放大层能可靠隐藏。