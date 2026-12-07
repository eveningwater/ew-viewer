---
title: ew-viewer
---


图片预览层：缩放、旋转、翻转、全屏、缩略图与无缝滑动的自动轮播。有一个 peer 依赖 `@ew-color-picker/utils`。

## 安装

```bash
pnpm add ew-viewer
```

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";
```

## 基础用法

```ts
const viewer = new EWViewer({
  img: ["/a.png", "/b.png", "/c.png"],
  previewMode: "img",
});

viewer.viewImage();    // 打开第 0 张
viewer.viewImage(1);   // 打开第 1 张
viewer.destroy();      // 解绑监听、清定时器、移除节点
```

构造参数支持四种形态：

```ts
new EWViewer("/a.png");
new EWViewer(document.querySelector("img")!);
new EWViewer(["/a.png", "/b.png"]);
new EWViewer({ img: ["/a.png"], previewMode: "bg" });
```

## 在线示例

<Demo name="viewer-basic" title="打开预览层" />

## 选项

| 选项 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `img` | `string \| HTMLImageElement \| (string \| HTMLImageElement)[]` | - | 图片地址或元素，必填 |
| `container` | `HTMLElement \| string` | `document.body` | 预览层挂载容器 |
| `previewMode` | `'bg' \| 'img'` | `'bg'` | 背景图渲染或 `<img>` 渲染 |
| `isClickOutside` | `boolean` | `true` | 点击遮罩是否关闭 |
| `showCloseBtn` | `boolean` | `true` | 是否显示关闭按钮 |
| `showCloseBtnIcon` | `string` | 内置 SVG | 关闭按钮内容 |
| `closeTime` | `number` | `200` | 打开/关闭动画延时（ms） |
| `zoomOnWheeling` | `boolean` | `true` | 是否允许滚轮缩放 |
| `autoSize` | `boolean` | `true` | 窗口 resize 时是否重算尺寸 |
| `minImageRatio` / `maxImageRatio` | `number` | `0.1` / `1` | 缩放比例区间 |
| `imageRatio` | `number` | `0.9` | 初始缩放比例 |
| `showToolBar` | `boolean` | `true` | 是否显示工具栏 |
| `currentImageIndex` | `number` | `0` | 初始图片下标 |
| `autoOpen` | `boolean` | `false` | 渲染完成是否自动打开 |
| `loop` | `boolean` | `true` | 首尾是否循环；切换为滑动过渡，首尾无缝衔接 |
| `interval` | `number` | `5000` | 自动轮播间隔（ms） |
| `minRotate` / `maxRotate` | `number` | `-Infinity` / `Infinity` | 旋转角度边界 |
| `zIndex` | `number` | `2000` | 预览层层级，也可用 CSS 变量 `--ew-viewer-z-index` 覆盖 |
| `zoomInIcon` / `zoomOutIcon` | `string` | 内置 SVG | 缩放按钮内容 |
| `oneToOneIcon` / `resetIcon` | `string` | 内置 SVG | 1:1 与重置按钮内容 |
| `rotateLeftIcon` / `rotateRightIcon` | `string` | 内置 SVG | 旋转按钮内容 |
| `flipLeftIcon` / `flipRightIcon` | `string` | 内置 SVG | 翻转按钮内容 |
| `prevIcon` / `nextIcon` | `string` | 内置 SVG | 上一张 / 下一张按钮内容 |
| `playIcon` / `pauseIcon` | `string` | 内置 SVG | 轮播播放 / 暂停按钮内容 |
| `fullscreenIcon` | `string` | 内置 SVG | 全屏按钮内容 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `viewImage(index?)` | 打开预览层，可指定下标 |
| `open(time?)` | 显示预览层，`time` 覆盖 `closeTime` |
| `close(time?)` | 关闭预览层并重置旋转/翻转 |
| `update()` | 用最近一次构造参数重建预览层 |
| `destroy()` | 完整销毁：解绑监听、清空定时器、移除节点，可重复调用 |
| `requestFullscreen()` | 进入浏览器全屏 |
| `exitFullscreen()` | 退出浏览器全屏 |
| `resetImage()` | 重置当前图片的旋转、翻转与缩放 |

## 轮播

`loop: true`（默认）时首尾无缝衔接：轨道首尾各放一个克隆位，越界滑动结束后无声归位，因此不会出现跳帧。`autoOpen: true` 配合 `interval` 可直接自动播放；工具栏的播放/暂停按钮控制 `isPlaying`，手动切换图片会重新计时。

```ts
new EWViewer({
  img: ["/a.png", "/b.png", "/c.png"],
  autoOpen: true,
  interval: 3000,
}).viewImage();
```

## 常见问题

**样式没生效？**
从 0.0.1 起包内不再注入 `<style>`，必须自行 `import "ew-viewer/style.css"`（IIFE 场景引入 `dist/style.css`）。

**SSR / Node 环境导入报错？**
包内所有 DOM 访问都在构造与实例方法中；非浏览器环境构造时会 `warn` 并直接返回。

**同一容器多个实例？**
每个实例持有自己的根节点，互不替换；`destroy()` 只移除自己的节点。

**需要自己安装 `@ew-color-picker/utils` 吗？**
需要，它是 peer 依赖（0.0.3 起为 `^2.0.26`）；npm 7+ / pnpm 8+ 会自动安装，已经用了 `ew-color-picker` 的项目共用同一份。

**点击图片周围的空白没有关闭预览层？**
0.0.3 已修复：铺满内容区的图片框不再参与命中，点击留白可以关闭，点击图片本身不会触发关闭。