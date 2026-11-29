# ew-auto-image

长图自动裁剪 + hover 局部放大的图片展示插件。有一个 peer 依赖 `@ew-color-picker/utils`。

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

构造函数签名为 `new EWAutoImage(url?, options?, container?)`：

- `url`：长图地址
- `options`：裁剪与交互配置
- `container`：挂载容器，可传元素或选择器，默认 `document.body`

同一容器可以创建多个实例，各自渲染自己的 `.ew-auto-image-item`，互不覆盖。

## 在线示例

::: tip 说明
在线示例通过 unpkg 加载包产物，需要网络可用，且 npm 上已发布对应版本。
:::

<AutoImagePlayground />

## 选项

| 选项 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | 宽高比（不是缩放倍数），决定裁剪高度 |
| `alt` | `string` | `'图片加载中'` | 图片 `alt` |
| `direction` | `'vertical' \| 'horizontal'` | `'vertical'` | hover 放大跟随的轴向 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `update(url, options?)` | 更新图片地址与配置，同时同步内部 `url` |
| `destroy()` | 解绑事件、清除定时器并移除节点 |

## 行为说明

- 裁剪由 `scale` 决定：容器宽度固定，预览区高度为 `宽度 / scale`，长图按 `object-fit: cover` 裁切。
- hover 时叠加一层完整长图，`direction` 控制跟随轴向：`vertical` 只跟随水平方向、`horizontal` 只跟随垂直方向。
- 鼠标移出后 100ms 隐藏放大层，避免移动过程中闪烁。
- 底部进度条宽度等于横向进度百分比，可当作“当前看的是长图哪一段”的提示。

## 常见问题

**hover 放大不跟随鼠标？**
`direction` 决定轴向：`vertical` 只跟随水平方向、`horizontal` 只跟随垂直方向。

**样式没生效？**
包内不做运行时样式注入，需要 `import "ew-auto-image/style.css"`（IIFE 场景引入 `dist/style.css`）。

**SSR / Node 环境？**
构造时会检测浏览器环境，非浏览器环境 `warn` 后直接返回，不会访问 DOM API。
