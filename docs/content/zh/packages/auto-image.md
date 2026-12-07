---
title: ew-auto-image
---


长图 / 宽图自动裁剪插件：把整张图裁剪进固定框，hover 时在框内二维跟随光标平移。有一个 peer 依赖 `@ew-color-picker/utils`。

## 安装

```bash
pnpm add ew-auto-image
```

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";
```

## 基础用法

```ts
new EWAutoImage(
  "/long.png",
  { scale: 16 / 9, alt: "长图" },
  document.querySelector(".host")!
);
```

构造签名为 `new EWAutoImage(url?, options?, container?)`：

- `url`：长图地址
- `options`：裁剪与交互配置
- `container`：挂载容器，支持元素或选择器，默认 `document.body`

同一容器可以创建多个实例，各自渲染自己的 `.ew-auto-image-item`，互不覆盖。

## 在线示例

纵向长图，光标上下移动：

<Demo name="auto-image-long" title="纵向长图：上下跟随" />

横向宽图，光标左右移动：

<Demo name="auto-image-wide" title="横向宽图：左右跟随" />

## 选项

| 选项 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | 宽高比（不是缩放倍数），决定裁剪高度 |
| `alt` | `string` | `'图片加载中'` | 图片 `alt` |

## 方法

| 方法 | 说明 |
| --- | --- |
| `update(url, options?)` | 更新图片地址与配置，同时同步内部 `url` |
| `destroy()` | 解绑事件、清除定时器并移除节点 |

## 行为说明

- 裁剪由 `scale` 决定：容器宽度固定，预览区高度为 `宽度 / scale`，图片按 `object-fit: cover` 裁切。
- hover 时叠加一层完整图片，并按光标位置二维平移：光标 x/y 映射到 `object-position` 的 x/y，横向、纵向移动分别查看对应区域；固定框尺寸不变，图片不缩放。
- 鼠标移出后 100ms 隐藏平移层，避免移动过程中闪烁。
- 底部进度条宽度等于纵向百分比，可当作「当前看的是图片哪一段」的提示。

## 常见问题

**hover 时图片不跟随光标？**
确认已引入样式文件；缺少 `.ew-auto-image-item-show` 相关规则时，叠加层会一直显示且无法平移。

**样式没生效？**
包内不做运行时样式注入，需要 `import "ew-auto-image/style.css"`（IIFE 场景引入 `dist/style.css`）。

**SSR / Node 环境？**
构造时会检测浏览器环境，非浏览器环境 `warn` 后直接返回，不会访问 DOM API。