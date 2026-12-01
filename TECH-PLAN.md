# ew-viewer / ew-auto-image npm 包技术方案

> 范围：把 `website-doc/src/plugins/ewViewer.ts`、`src/plugins/ewAutoImage.ts` 抽离为可发布的 npm 包，仓库落在 `other/ew-viewer/`。
> 已确认决策：**pnpm monorepo 双包**（`ew-viewer` + `ew-auto-image`），公共工具直接使用同作者的 `@ew-color-picker/utils`；改造程度为**迁移 + 修必修问题**，对外用法保持兼容。

## 1. 目标与验收标准

| 编号 | 目标 | 验收方式 |
| --- | --- | --- |
| G1 | 不再引入 `@popperjs/core`、`file-saver`、`ew-message`，也不再依赖本地 `../config` 的 `process.env`；唯一运行时依赖为 `@ew-color-picker/utils` | `package.json` 的 `dependencies` 只有一项；ESM 产物外部引用仅此包 |
| G2 | 用法与现有站点一致，迁移只改 import 路径 | `new EWViewer({...}).viewImage()`、`new EWAutoImage(url, opts, el)` 行为不变 |
| G3 | ESM / CJS / IIFE 三形态 + 完整类型声明 | `dist/` 产物矩阵 + `tsc` 对 d.ts 的自检 |
| G4 | 无内存泄漏：销毁后不再操作 DOM、无残留定时器与全局监听 | 单测断言 `destroy()` 后监听器计数归零、timer 清空 |
| G5 | 多实例互不干扰（同容器两个 viewer / 多张自动裁剪图） | jsdom 单测：同容器建 2 个实例，节点数与引用各自独立 |
| G6 | 双包可独立安装、独立发版，版本保持同步 | `pnpm -r publish` 一次产出两个包 |

## 2. 现状盘点

### 2.1 体量

| 文件 | 行数 | 说明 |
| --- | --- | --- |
| [ewViewer.ts](file:///Users/eveningwater/Desktop/eveningwater-open-project/website-doc/src/plugins/ewViewer.ts) | 1066 | 含约 170 行内联 CSS；图片预览、缩放、旋转、翻转、全屏、缩略图、轮播 |
| [ewAutoImage.ts](file:///Users/eveningwater/Desktop/eveningwater-open-project/website-doc/src/plugins/ewAutoImage.ts) | 224 | 含约 90 行内联 CSS；长图裁剪 + hover 局部放大 |
| [viewer.d.ts](file:///Users/eveningwater/Desktop/eveningwater-open-project/website-doc/src/types/viewer.d.ts) | 41 | 需转为可导出类型（`d.ts` 里带 `export` 即可被 package 复用） |
| [icon.ts](file:///Users/eveningwater/Desktop/eveningwater-open-project/website-doc/src/const/icon.ts) | 39 | 只迁 viewer 用到的 15 个图标工厂函数 |

### 2.2 依赖方案：改用 `@ew-color-picker/utils`

两个类都继承 [base-utils.ts](file:///Users/eveningwater/Desktop/eveningwater-open-project/website-doc/src/utils/base-utils.ts)，而这个基类是 505 行的“万能工具箱”，自身牵连 4 个运行时依赖和一个构建期变量：

```
base-utils.ts
├── @popperjs/core      → renderPopper()
├── file-saver          → saveAs()
├── ew-message          → isDom()、checkContainer()
├── numberTochar        → convertNumber()（本地模块，非 npm 包）
└── ../config           → setBrowserUrl() 使用 process.env.NODE_ENV
```

两个插件实际只用到 20 个纯 DOM / 类型判断方法，这些能力已由同作者的 **`@ew-color-picker/utils@2.0.16`** 提供。因此**不再自建 shared 包**，直接安装该包、把“继承基类”改为具名函数导入即可。已核对该包的 `dist/packages/utils/src/*.d.ts` 与 `utils.esm.js` 实现：

| 需要的能力 | `@ew-color-picker/utils` 提供情况 | 结论 |
| --- | --- | --- |
| `$` / `$$` | `$` 返回 `T \| null`；`$$` 返回 `NodeListOf<T>` | 可直接用，注意 `$` 可能为 `null`、`$$` 不再是数组 |
| `on` / `off` | 均导出；2.0.16 起支持 `boolean \| AddEventListenerOptions` | 可直接用，`{ signal }` 能正常解绑 |
| `isString` / `isNumber` / `isBoolean` / `isObject` / `isDom` | 均导出，且是类型守卫 | 可直接用（`isDom` 的 SSR 问题已在 2.0.16 修复） |
| `create` / `insertNode` / `getRect` / `checkContainer` / `warn` | 均导出 | 可直接用；`checkContainer` 未命中选择器时 `warn` 并回退 `document.body` |
| `addClass` / `removeClass` / `hasClass` | 均导出 | 可直接用（实现基于 `className` 字符串，勿用于 SVG 元素） |
| `assign` | 对应 `extend`（`Object.assign` 语义） | 改个名即可 |
| `handleClassName` | 导出，但只接受 1 个参数 | 现有调用均为单参，兼容 |
| `createElement(html 字符串)` | 无，只有 `createByTemplate`（返回 `DocumentFragment`） | 需本地 3 行适配 |
| `handleTemplate` | 无 | 需本地 5 行补位 |
| `isValidImage` | 无 | 由 5.2 的 `measure()` 统一承担，不再需要单独实现 |
| `isBrowser` | 导出（模块顶层常量） | 用作 SSR 守卫 |

**2.0.16 已修复的历史问题（原计划做包内兜底，现可直接使用）**

| 编号 | 2.0.15 的问题 | 2.0.16 的处理 |
| --- | --- | --- |
| U1 | `on()` / `off()` 丢弃 `signal`，第 4 个参数被强制当成布尔 `capture` | 签名改为 `boolean \| AddEventListenerOptions`；`on` 收到对象参数时执行 `addEventListener(type, fn, { passive: false, ...options })`，`signal` / `once` / `capture` 原样透传；`off` 也直接透传 |
| U2 | `isDom()` 在 Node 环境抛 `ReferenceError` | 入口先判 `typeof window === 'undefined'` 返回 `false`，再逐个检查 `HTMLElement` / `HTMLCollection` / `NodeList` 是否存在；类型收紧为 `el is HTMLElement \| HTMLCollection \| NodeList` |

结论：**不再需要本地 `bind()`**，生命周期直接用 `on(el, type, fn, { signal })`；`passive: false` 也由 utils 默认补上，正好满足滚轮 `preventDefault()` 的需求。

**2.0.16 新增能力，与本方案相关的**

| 新增导出 | 用途 | 是否采用 |
| --- | --- | --- |
| `isRemoveNode(el)` | 判断节点仍在文档中且可移除 | 用于 `destroy()` / `update()` 前置判断 |
| `wrapperArrayValue(v)` | 非数组包成数组 | 简化 `img` 入参归一化 |
| `isValidNumber(v)` | 排除 `NaN` 的数值判断 | 替换手写的 `isNumber(v) && !Number.isNaN(v)`（原 `init` 校验里用到） |
| `hasOwn(obj, prop)` | 安全判断自有属性 | 可选，配置合并时使用 |
| `isNode(v)` | Node 判断 | 备用，本次可不引入 |
| `isDev()` | 当前实现恒返回 `true`（未接构建期变量） | **不要用于运行时分支** |

另外 `addClass` / `removeClass` 现在支持 `string \| string[]`，但内部仍基于 `el.className.split(" ")`，依旧不能用于 SVG 元素（`className` 是 `SVGAnimatedString`）。

**仍然缺的能力（包内兜底，2 个文件）**

| 缺失能力 | 兜底位置 | 规模 |
| --- | --- | --- |
| `createElement(html)`、`handleTemplate(cond, tpl)` | `src/internal/template.ts` | 约 15 行 |
| `injectStyle(id, css, nonce)` 引用计数注册表 | `src/internal/style.ts` | 约 30 行 |

`isValidImage` 不需要补：由 5.2 的 `measure()` 一并完成加载与校验。

落地形态：两个包各自维护 `src/internal/` 两个文件，其余工具全部从 utils 具名导入。

### 2.3 必修缺陷清单

P0 = 不修就没法作为包交付；P1 = 建议随迁移一起修；P2 = 记录为后续版本。

| 级别 | 位置 | 问题 | 修复方向 |
| --- | --- | --- | --- |
| P0 | `ewViewer.ts:242-265` | `generateImageStyle` 在 `onload` 回调里按**加载完成顺序** `push`，但 `setImageStyle` 用 `imageStyle[currentImageIndex]` 按**数组下标**取值 → 图片乱序加载时宽高/旋转/翻转错位 | 用 `Promise.all` 按 `index` 归位返回；`update()` 时重置数组 |
| P0 | `ewViewer.ts:248-263` | `resolve` 写在 `forEach` 内，第一张加载完就 resolve，其余尺寸可能未就绪；且 `appendChild` 后立刻 `removeChild`，依赖浏览器继续加载的隐式行为 | 改为 detached `Image` 对象，不插入 DOM；统一 `Promise.all` |
| P0 | `ewViewer.ts:224-241` + `:242` | 一张图被 `Image()` 加载两次（校验一次、测量一次），`init` 的 Promise 嵌套在 `new Promise(async ...)` 里属于反模式 | 合并为一次 `measureImages()`：同时得到 `valid` + 尺寸，删掉 `validateImgParam` 的双重加载 |
| P0 | `ewViewer.ts:835-836` | `window` 的 `resize` 监听无解绑，`destroy()` 后仍在跑，访问已移除节点 | 实例级 `AbortController`，监听统一用 `on(el, type, fn, { signal })`，`destroy()` 中 `abort()` |
| P0 | `ewViewer.ts:875`、`:1040-1043` | 轮播 `setTimeout` 链在 `destroy()` 时未清除；`close` 与轮播定时器互相覆盖 | 收敛为 `this.timers: Set<timer>`，`destroy()` 全清 |
| P0 | `ewViewer.ts:441-450`、`ewAutoImage.ts:123-132` | 样式以固定 id（`ew-preview-img-style` / `ew-auto-img-style`）注入，只判断“是否存在” → 升级包后旧样式残留；多实例重复注入；无法在 CSP `style-src` 场景关闭 | 包内 `injectStyle(id, css)` 引用计数注册表 + `injectStyle: false` 选项 |
| P0 | `ewViewer.ts:650`、`:659`、`ewAutoImage.ts:150` | 以容器为查询根 `this.$('.ew-viewer', container)`：同容器第二个实例会命中第一个实例的节点，`insertNode` 直接把旧节点替换掉 | 建 DOM 时持有直接引用，不再二次查询；容器只做 `appendChild` |
| P0 | `ewAutoImage.ts:150` | 容器内只要存在任意 `.ew-auto-image-item` 就跳过渲染 → 同容器多张长图只渲染第一张 | 改为实例自己的标志位 `this.rendered` |
| P0 | `ewAutoImage.ts:157-175` | `update()` 不更新 `this.url`，后续 `render()` 仍用旧地址 | `update()` 内同步 `this.url = url` |
| P0 | `ewViewer.ts:151-223` | `resolve(false)` 后缺 `return`（`:156`、`:206`、`:213`），Promise 已 settle 但继续解析/赋值 | 改为 `async` 函数直接 `return false / true`，去掉手写 Promise |
| P0 | `ewViewer.ts:735`、`:770` | `$fullEl.firstElementChild?.ownerDocument`：`$fullEl` 为 `null` 时抛 `TypeError`（图片列表为空、或节点未渲染时调用全屏） | 空值兜底 + 全屏能力检测（`documentElement.requestFullscreen` 不存在时直接 return） |
| P0 | `ewViewer.ts:485-493`、`:788-794` | `imageStyle` 为空数组时解构 `undefined` 抛错（`close()` → `resetImage()` 链路） | 取不到 meta 时安全退出 |
| P1 | `ewViewer.ts:273` | `z-index: 2000` 硬编码，与宿主站点弹层冲突 | 新增 `zIndex?: number`，写入根节点 inline style |
| P1 | `ewViewer.ts:813-824` | 关闭判定依赖 `className.includes(...)` 字符串匹配 | 改为 `data-ew-role` 属性 + `closest()` |
| P1 | `ewViewer.ts:456-474` | 每次 `setImageStyle` 都读 `offsetWidth/offsetHeight`，滚轮缩放时强制同步布局 | `requestAnimationFrame` 合并到一帧一次 |
| P1 | `ewViewer.ts:960-973` | 翻转逻辑 `scaleX -= 1` 后只允许 `0 / -1`，语义等价于 `toggle` | 简化为 toggle，行为不变 |
| P1 | `ewViewer.ts:110-119` | `update()` 全量重建 DOM，销毁旧节点但旧监听仍在（依赖 P0 的生命周期修复） | 重建前 `abort` 旧 controller，重建后新建 |
| P1 | `ewAutoImage.ts:194`、`:195` | `display = 'initial'` 对 `div` 解析为 `inline`，靠 CSS 绝对定位兜住 | 改为 `display = 'block'` |
| P2 | 全局 | 无键盘支持（Esc 关闭 / 方向键切换）、无 `body` 滚动锁、无触屏双指缩放、无 `role="dialog"` | 后续 minor 版本 |
| P2 | `viewer.d.ts:39-41` | `ViewerDocument` 用 `[prop: string]: any` 兜底全屏前缀 | 精确声明 4 组前缀方法 |

## 3. 仓库结构

```
other/ew-viewer/
├── package.json                 # 私有根包，只放脚本与公共 devDependencies
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── .npmrc                       # 发布配置（access=public）
├── .gitignore
├── README.md
├── TECH-PLAN.md
├── packages/
│   ├── viewer/                  # ew-viewer
│   │   ├── package.json
│   │   ├── vite.config.ts       # ESM/CJS，external utils
│   │   ├── vite.config.iife.ts  # IIFE，把 utils 内联成单文件
│   │   ├── tsconfig.json
│   │   ├── README.md
│   │   └── src/
│   │       ├── index.ts         # export default EWViewer + named + types
│   │       ├── viewer.ts        # ← src/plugins/ewViewer.ts
│   │       ├── viewer.css       # ← viewerStyle() 返回值
│   │       ├── types.ts         # ← src/types/viewer.d.ts（补 export）
│   │       ├── icons.ts         # ← src/const/icon.ts 里 viewer 用到的 15 个工厂
│   │       ├── internal/
│   │       │   ├── template.ts  # createElement / handleTemplate 补位
│   │       │   └── style.ts     # injectStyle 引用计数注册表
│   │       └── __tests__/viewer.spec.ts
│   └── auto-image/              # ew-auto-image
│       ├── package.json
│       ├── vite.config.ts
│       ├── vite.config.iife.ts
│       ├── tsconfig.json
│       ├── README.md
│       └── src/
│           ├── index.ts
│           ├── auto-image.ts    # ← src/plugins/ewAutoImage.ts
│           ├── auto-image.css
│           ├── types.ts
│           ├── internal/        # 与 viewer 同结构的三个补位文件
│           └── __tests__/auto-image.spec.ts
└── playground/                  # 本地联调 demo，不进 git tag 产物
    ├── index.html
    └── src/main.ts
```

文件迁移映射：

| 源 | 目标 | 处理 |
| --- | --- | --- |
| `src/plugins/ewViewer.ts` L1-24 | `packages/viewer/src/viewer.ts` | 图标从 `./icons` 导入，类型从 `./types` 导入，工具函数从 `@ew-color-picker/utils` 具名导入，去掉 `ewWebsiteBaseUtils` 继承 |
| `src/plugins/ewViewer.ts` L266-440 | `packages/viewer/src/viewer.css` + `style.ts` | 内容原样搬迁为 `.css`，`style.ts` 用 `?inline` 引入并导出字符串；`z-index` 改用 `var(--ew-viewer-z-index, 2000)` |
| `src/plugins/ewViewer.ts` L26-84 | `packages/viewer/src/viewer.ts` | `defaultConfig` 提到模块级常量，避免每次实例化重算图标字符串 |
| `src/types/viewer.d.ts` | `packages/viewer/src/types.ts` | 补 `export`，拆分 `EWViewerOptions` / `EWViewerParam` / `ImageMeta` |
| `src/plugins/ewAutoImage.ts` | `packages/auto-image/src/auto-image.ts` | 同上；`AutoImageOptions` 从内部 interface 提升为导出类型 |
| `src/const/icon.ts` L15-28 | `packages/viewer/src/icons.ts` | 只取 viewer 使用的 15 个工厂函数，去掉 `browserIconList` 等站点专用常量 |

## 4. 包设计

### 4.1 命名与版本

| 包 | 名称 | 可见性 | 初始版本 |
| --- | --- | --- | --- |
| viewer | `ew-viewer` | public | `0.0.1` |
| auto-image | `ew-auto-image` | public | `0.0.1` |

- npm 上 `ew-viewer`、`ew-auto-image` 均未被占用（已核对 registry 返回 404），与已有的 `ew-message`、`ew-color-picker` 命名风格一致。
- 版本策略：两个包同号推进，从 `0.0.1` 起，之后每次改动递增 patch；两包共用同一份 utils 与同一套补位逻辑，保持锁步便于回归，暂不引入 changesets（若后续节奏不一致再引入）。
- 运行时依赖：两个包都只声明 `"@ew-color-picker/utils": "^2.0.16"`；构建与测试工具全部放 `devDependencies`。
- 兼容性约束：只使用 utils 的稳定导出（`$` / `on` / `off` / `extend` / `isXxx` / `create` / `insertNode` / `getRect` / `checkContainer` / `warn` / `addClass` / `removeClass` / `isBrowser`），升级 utils 前跑一遍回归即可。

### 4.2 入口与导出

```jsonc
// packages/viewer/package.json
{
  "name": "ew-viewer",
  "version": "0.0.1",
  "description": "轻量图片预览插件：缩放、旋转、翻转、全屏、缩略图与自动轮播",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "unpkg": "./dist/index.iife.js",
  "jsdelivr": "./dist/index.iife.js",
  "dependencies": {
    "@ew-color-picker/utils": "^2.0.16"
  },
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    },
    "./package.json": "./package.json"
  },
  "files": ["dist", "README.md"]
}
```

导出面：

```ts
// packages/viewer/src/index.ts
export { default, default as EWViewer } from "./viewer";
export type {
  EWViewerOptions,
  EWViewerParam,
  EWViewerParamItem,
  InstanceViewer,
} from "./types";
// 不 re-export @ew-color-picker/utils 的任何内容，公开 API 只暴露自身类型
```

兼容策略：保留 `default export` 和 `InstanceViewer` 类型名，站点迁移只需把 `import ewViewer from "../plugins/ewViewer"` 换成 `import EWViewer from "ew-viewer"`，实例方法与构造参数完全不变。

### 4.3 公共 API

**EWViewer**

构造：`new EWViewer(options: EWViewerOptions | string | HTMLImageElement | (string | HTMLImageElement)[])`

| 选项 | 类型 | 默认 | 变化 |
| --- | --- | --- | --- |
| `img` | `string \| HTMLImageElement \| (string \| HTMLImageElement)[]` | - | 不变 |
| `container` | `HTMLElement \| string` | `document.body` | 不变 |
| `previewMode` | `'bg' \| 'img'` | `'bg'` | 不变 |
| `isClickOutside` / `showCloseBtn` / `showToolBar` / `autoSize` / `zoomOnWheeling` | `boolean` | 见原实现 | 不变 |
| `closeTime` / `imageRatio` / `minImageRatio` / `maxImageRatio` / `minRotate` / `maxRotate` / `interval` / `currentImageIndex` | `number` | 见原实现 | 不变 |
| `autoOpen` / `loop` | `boolean` | `false` / `true` | 不变 |
| 图标类（`zoomInIcon` 等 12 项） | `string` | 内置 SVG | 不变 |
| `zIndex` | `number` | `2000` | 新增 |
| `injectStyle` | `boolean` | `true` | 新增，CSP 或自管样式时置 `false` |
| `styleNonce` | `string` | `undefined` | 新增，CSP `nonce` 透传 |

方法：`open(time?)` / `close(time?)` / `viewImage(index?)` / `update()` / `destroy()`，语义不变；`destroy()` 变为完整销毁（解绑监听、清定时器、释放样式引用、移除节点），可重复调用。

**EWAutoImage**

构造：`new EWAutoImage(url?: string, options?: AutoImageOptions, container?: HTMLElement | string)`

| 选项 | 类型 | 默认 | 变化 |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | 不变（宽高比，非缩放倍数） |
| `alt` | `string` | `'图片加载中'` | 不变 |
| `direction` | — | — | 移除，hover 固定为二维平移（光标 x/y → `object-position` x/y） |
| `injectStyle` / `styleNonce` | `boolean` / `string` | `true` / `undefined` | 新增 |

方法：`update(url, options?)` / `destroy()`。`update()` 修复为同时更新内部 `url`。

### 4.4 utils 使用约定

`src/internal/` 是唯一允许出现“本地工具代码”的地方，只放 2 个文件，单个不超过 40 行：

| 文件 | 内容 | 原因 |
| --- | --- | --- |
| `template.ts` | `createElement(html)`、`handleTemplate(cond, tpl)` | utils 无对应导出 |
| `style.ts` | `injectStyle(id, css, nonce)` 引用计数注册表 | utils 无样式注入能力 |

事件绑定、类型判断、DOM 查询、类名操作、容器解析等全部直接用 utils，不再本地复制（`on` 自 2.0.16 起支持 `{ signal }`）。

其余工具一律从 `@ew-color-picker/utils` 具名导入，禁止：

- 在 `internal/` 之外重新实现 `$`、`isString`、`addClass` 等已存在的工具；
- 从 utils 里 `import *`（会破坏 tree-shaking，把颜色转换等无关代码带进产物）；
- 在公开类型里引用 utils 的类型（保持 `.d.ts` 与第三方解耦）；
- 使用 `isDev()` 做运行时分支（当前实现恒为 `true`）；
- 携带业务语义（如 `setBrowserUrl`、`saveAs`、`renderPopper` 这些站点专用能力不迁入）。

两个包各存一份 `internal/`（合计约 45 行重复），换取包之间零耦合、可独立发版；后续若 utils 补上对应能力，直接删除本地实现并替换导入。

## 5. 依赖解耦与关键修复设计

### 5.1 从“继承基类”改为“导入函数”

```ts
// 现在
class ewViewer extends ewWebsiteBaseUtils { ... this.$(".x") ... }

// 改为
import {
  $, on, extend, isString, isNumber, isBoolean, isObject, isDom,
  create, insertNode, getRect, checkContainer, warn, isBrowser,
} from "@ew-color-picker/utils";
import { createElement, handleTemplate } from "./internal/template";

class EWViewer {
  constructor(options) {
    if (!isBrowser) {
      warn("[ew-viewer]: 需要浏览器环境");
      return;
    }
    ...
  }
}
```

收益：类不再携带基类的 20 多个无关方法，公开类型自包含、`.d.ts` 不引用第三方类型；同时摆脱 `@popperjs/core`、`file-saver`、`ew-message`、`process.env`。调用点从 `this.$()` 变 `$()`、`this.assign` 变 `extend`，属于机械替换，风险低。

### 5.2 图片测量（P0 核心修复）

```ts
export interface ImageMeta {
  naturalWidth: number;
  naturalHeight: number;
  scaleWidth: number;
  scaleHeight: number;
  scaleX: number;
  scaleY: number;
  rotate: number;
}

function measure(src: string): Promise<ImageMeta | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        scaleWidth: 0, scaleHeight: 0, scaleX: 0, scaleY: 0, rotate: 0,
      });
    img.onerror = () => resolve(null);   // 统一在这里判定“无效图片”，删掉原来的双重校验
    img.src = src;
  });
}

// 调用侧：一次加载，结果按下标严格对齐，顺带过滤失效项
async function resolveImages(list: string[]) {
  const metas = await Promise.all(list.map(measure));
  const valid: string[] = [];
  const styles: ImageMeta[] = [];
  metas.forEach((meta, i) => {
    if (meta) { valid.push(list[i]); styles.push(meta); }
  });
  return { valid, styles };
}
```

配套：`update()` 时 `this.imageStyle = []` 重新赋值（而不是 `push`），消除数组无限增长；`setImageStyle` / `resetImage` 首行判空。

### 5.3 生命周期与多实例隔离

```ts
class EWViewer {
  #ac: AbortController | null = null;
  #timers = new Set<ReturnType<typeof setTimeout>>();
  #releaseStyle: (() => void) | null = null;

  #bind() {
    this.#ac = new AbortController();
    const { signal } = this.#ac;
    on(window, "resize", () => this.setImageStyle(), { signal });
    on(this.#el, "wheel", this.#onWheel, { signal });
    // ...
  }
  #setTimer(fn: () => void, ms: number) {
    const id = setTimeout(() => { this.#timers.delete(id); fn(); }, ms);
    this.#timers.add(id);
    return id;
  }
  destroy() {
    this.#ac?.abort();
    this.#ac = null;
    this.#timers.forEach(clearTimeout);
    this.#timers.clear();
    this.#releaseStyle?.();
    this.#releaseStyle = null;
    this.#el?.remove();
    this.#el = null;
  }
}
```

`on()` 自 2.0.16 起对对象参数执行 `addEventListener(type, fn, { passive: false, ...options })`，所以 `signal` 生效、`passive: false` 默认就位，滚轮里的 `preventDefault()` 不会被浏览器忽略。这也是不需要再包一层 `bind()` 的原因。

多实例隔离的做法：`render()` 内一次性构造好根节点并保存 `this.#el`、`this.#contentEl`、`this.#toolbarEl` 等直接引用，删除 `initDom()` 里所有 `this.$(".ew-viewer", container)` 形式的二次查询；容器只负责 `container.appendChild(this.#el)`。`update()` 走 `teardown → render` 的同一套流程。

### 5.4 样式注入注册表

```ts
// packages/*/src/internal/style.ts（两个包各一份，内容一致）
const registry = new Map<string, { el: HTMLStyleElement; count: number }>();

export function injectStyle(id: string, css: string, nonce?: string) {
  if (!isBrowser) return () => {};
  let entry = registry.get(id);
  if (!entry) {
    const el = document.createElement("style");
    el.id = id;
    el.textContent = css;
    if (nonce) el.setAttribute("nonce", nonce);
    document.head.appendChild(el);
    entry = { el, count: 0 };
    registry.set(id, entry);
  }
  entry.count += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const cur = registry.get(id);
    if (!cur) return;
    cur.count -= 1;
    if (cur.count <= 0) {
      cur.el.remove();
      registry.delete(id);
    }
  };
}
```

样式 id 从 `ew-preview-img-style` / `ew-auto-img-style` 改为 `ew-viewer-style` / `ew-auto-image-style`。类名（`.ew-viewer*`、`.ew-auto-image*`）全部保持不变，避免站点既有 CSS 出现视觉回归；迁移时在站点样式表里补一条旧 id 节点的清理逻辑或直接依赖 `destroy()`。

### 5.5 z-index 与主题

- 根节点 `style.setProperty("--ew-viewer-z-index", String(zIndex))`，CSS 写 `z-index: var(--ew-viewer-z-index, 2000)`，不改 CSS 结构即可被宿主覆盖。
- 遮罩色、按钮底色暂不做变量化（P2），避免超出本次范围。

## 6. 构建与产物

### 6.1 工具链

沿用作者熟悉的 Vite：每个包跑两次构建 —— `vite.config.ts` 产出 ESM/CJS 并把 `@ew-color-picker/utils` 设为 external（消费者复用同一份 utils，产物更小）；`vite.config.iife.ts` 不 external，把 utils 打进单文件供 CDN 直接 `<script>` 引用。类型用 `vite-plugin-dts` 输出。

备选：`tsup`（配置更短、dts 生成更稳）。如果 `vite-plugin-dts` 在多包联动下报路径问题，直接切 `tsup --format esm,cjs,iife --dts`，external 与产物结构不变。

### 6.2 产物矩阵

| 包 | 产物 | 目标 |
| --- | --- | --- |
| `ew-viewer` | `dist/index.js`（ESM）、`dist/index.cjs`、`dist/index.iife.js`（全局 `EWViewer`）、`dist/index.d.ts` | ESM gzip < 8 KB（不含 utils）；IIFE 含 utils |
| `ew-auto-image` | 同上（全局 `EWAutoImage`） | ESM gzip < 4 KB；IIFE 含 utils |

`build.target: "es2020"`，与站点 `tsconfig` 的 `target` 一致；不产出 polyfill。IIFE 体积以构建实测为准，若明显超过 utils 本身（27 KB min）的重量级，先检查是否因 `import *` 或未显式 external 把颜色转换等无关代码带进了产物。

### 6.3 配置样例

```yaml
# pnpm-workspace.yaml
packages:
  - "packages/*"
  - "playground"
```

```jsonc
// 根 package.json
{
  "name": "ew-viewer-monorepo",
  "private": true,
  "packageManager": "pnpm@9.0.0",
  "scripts": {
    "build": "pnpm -r --filter './packages/*' run build",
    "test": "pnpm -r run test",
    "typecheck": "pnpm -r run typecheck",
    "dev": "pnpm --filter playground run dev",
    "release": "pnpm build && pnpm -r --filter './packages/viewer' --filter './packages/auto-image' publish --access public --no-git-checks"
  },
  "devDependencies": {
    "typescript": "^5.5.4",
    "vite": "^5.4.0",
    "vite-plugin-dts": "^4.0.0",
    "vitest": "^2.0.5",
    "jsdom": "^24.1.0",
    "@vitest/coverage-v8": "^2.0.5"
  }
}
```

```ts
// packages/viewer/vite.config.ts —— ESM / CJS，utils 外部化
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    target: "es2020",
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      fileName: (format) => (format === "es" ? "index.js" : "index.cjs"),
      formats: ["es", "cjs"],
    },
    rollupOptions: {
      external: ["@ew-color-picker/utils"],
      output: { exports: "default" },
    },
    sourcemap: true,
  },
  plugins: [dts({ include: ["src"], insertTypesEntry: true })],
});
```

```ts
// packages/viewer/vite.config.iife.ts —— CDN 单文件，utils 内联
import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    target: "es2020",
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "EWViewer",
      fileName: () => "index.iife.js",
      formats: ["iife"],
    },
    rollupOptions: { output: { exports: "default" } },
  },
});
```

`package.json` 的脚本相应为 `"build": "vite build && vite build --config vite.config.iife.ts"`。`ew-auto-image` 用同一份配置，只改 `name` 与文件名。

```jsonc
// packages/viewer/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist",
    "declaration": true,
    "noEmit": false,
    "types": ["vitest/globals"]
  },
  "include": ["src"]
}
```

root `tsconfig.base.json` 继承站点 tsconfig 的严格选项（`strict`、`noUnusedLocals`、`noUnusedParameters`），并开启 `"lib": ["ES2020", "DOM", "DOM.Iterable"]`。

### 6.4 样式交付

每个包把 CSS 放在 `src/viewer.css` / `src/auto-image.css`，运行时通过 `import css from "./viewer.css?inline"` 取得字符串（Vite 与 vitest 均支持 `?inline`），再交给 `internal/style.ts` 的 `injectStyle()` 注入。一份 CSS 同时服务两种场景：

1. 默认运行时注入（`injectStyle: true`）；
2. 需要静态 CSS 的用户显式 `import "ew-viewer/style.css"` 并设 `injectStyle: false`（构建时把同一份 CSS 以 `style.css` 输出到 `dist`）。

为此 `files` 需包含 `dist/style.css`，并设置 `"sideEffects": ["**/*.css"]`（其余代码保持可 tree-shake）。

## 7. 测试方案

`vitest` + `jsdom`，每包覆盖核心逻辑；`jsdom` 不支持的能力（`requestFullscreen`、真实 `wheel` 布局）用 `vi.stubGlobal` / 直接调用私有入口规避，不做假通过。

| 用例 | 断言 |
| --- | --- |
| 传字符串 / `img` 元素 / 数组 / `{ img }` 四种入参 | `imageDataList` 长度正确，无效地址被过滤 |
| **乱序加载**（手动控制 `onload` 顺序） | `imageStyle[i]` 与 `imageDataList[i]` 严格对应（覆盖 P0 修复） |
| `update()` 连续调用 3 次 | `imageStyle.length` 不增长，DOM 中只有一个根节点 |
| 同容器创建 2 个实例 | 各自持有独立根节点，互不替换 |
| `destroy()` | `AbortController.signal.aborted === true`、`#timers.size === 0`、容器内节点数归零、style 引用计数归零；触发 `window.resize` 不再有任何反应 |
| `internal/on()` 解绑 | 传 `{ signal }` 后 `abort()`，绑定在 `window` 上的 `resize` 不再触发（验证 utils 2.0.16 的 `signal` 透传） |
| `internal/template.ts` | 带缩进换行的 HTML 模板能返回首个元素节点，而不是空白文本节点 |
| `viewImage(1)` / `open()` / `close()` | 当前索引与 `show`/`hidden` 类正确 |
| 轮播播放 → `destroy()` | 之后不再有 `currentImageIndex` 变化（`vi.useFakeTimers`） |
| auto-image 构造 | 生成 `.ew-auto-image-item` 结构，`padding-bottom` 与 `scale` 匹配 |
| auto-image `mousemove` | 依据 `getBoundingClientRect` 计算出的 `objectPosition` 正确 |
| auto-image `update(url, { scale })` | `src` 更新且 `this.url` 同步 |

覆盖率门槛：行覆盖 ≥ 80%，分支 ≥ 70%（全屏、CSP 等降级分支单独排除并注释原因）。

## 8. Demo 与文档

- `playground/`：Vite 页面，覆盖单图、多图、长图裁剪、轮播、自定义图标、`injectStyle: false` + 静态 CSS 六种场景，作为发布前人工回归入口。
- 每包 `README.md` 结构：安装 → 快速开始（ESM / CDN 两种）→ 选项表 → 方法表 → 与旧版差异（新增 `zIndex`/`injectStyle`/`styleNonce`、`destroy()` 语义变化）→ 常见问题（CSP、SSR、多实例）。
- 根 `README.md` 只做仓库导航与两包简介。

## 9. 发布流程

1. `pnpm install && pnpm test && pnpm build` 全绿。
2. 检查 `dist`：ESM/CJS 的外部引用只有 `@ew-color-picker/utils`、无本地路径残留、`index.d.ts` 可被 `tsc` 直接消费、`index.iife.js` 双击打开可独立运行。
3. 两个包的 `version` 与 `dependencies` 里的 utils 版本保持同一份配置（当前 `0.0.1` / `^2.0.16`）。
4. `npm login` 后执行根脚本 `release`（`pnpm -r publish --access public`）。
5. 打 git tag `v0.0.1`。
6. 可选：GitHub Actions `on: push: tags: v*` 执行同样的 build/test/publish，密钥用 `NPM_TOKEN`。

## 10. website-doc 接入与回归

迁移顺序（保证任何一步中断站点都可用）：

1. 本地联调：在 `website-doc/package.json` 加 `"ew-viewer": "link:../other/ew-viewer/packages/viewer"`、`"ew-auto-image": "link:../other/ew-viewer/packages/auto-image"`，`pnpm install`。
2. 改引用（仅两处）：
   - [ContentRenderImage.ts](file:///Users/eveningwater/Desktop/eveningwater-open-project/website-doc/src/core/ContentRenderImage.ts#L3-L4)：`import EWViewer from "ew-viewer"`、`import EWAutoImage from "ew-auto-image"`；
   - [index.ts](file:///Users/eveningwater/Desktop/eveningwater-open-project/website-doc/src/core/index.ts#L17)：logo 预览的 `EWViewer`。
3. 删除 `src/plugins/ewViewer.ts`、`src/plugins/ewAutoImage.ts`；`src/utils/base-utils.ts` 仍有其他模块使用，**不删**；`src/types/viewer.d.ts` 与 `src/const/icon.ts` 里被 viewer 专用的图标工厂可保留（站点其他地方可能引用），只清理确定无引用的部分。
4. 回归清单：
   - 正文长图：裁剪显示 + hover 局部放大跟随鼠标；
   - 正文普通图点击：缩放、旋转、翻转、重置、全屏、缩略图切换、自动轮播、点击遮罩关闭；
   - header logo 点击预览；
   - 同一 `.main` 容器内的多张图互不覆盖（P0 多实例修复的验证点）；
   - 移动端 UA 下打开/关闭无异常（不要求手势能力）。
5. 发布后把 `link:` 换成正式版本号（`"ew-viewer": "^0.0.1"`），删除 `link:` 协议，避免 CI 因本地路径失败。
6. 回滚：`link:` 阶段直接回退提交；已发布阶段保留旧插件文件于 `git tag`，改回相对引用即可。

## 11. 风险与对策

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| 使用者装了低于 2.0.16 的 utils | `on()` 里的 `signal` 失效，`destroy()` 后监听残留（`^2.0.16` 已避免，但锁文件可能命中旧版本） | `peerDependencies` 不做要求，改为在 README 标注最低版本；`destroy()` 单测同时断言 resize 不再触发 |
| utils 升级改动导出或实现 | 构建失败或行为漂移 | `^2.0.16` 锁大版本，只依赖十余个稳定导出；升级前跑全量回归 |
| utils tree-shaking 不彻底 | IIFE 体积膨胀到几十 KB | ESM 走 external；IIFE 单独构建并实测；禁止 `import *` |
| `isDom()` 在 Node 环境抛 `ReferenceError` | SSR 构建或测试失败 | 所有 DOM 入口先判 `isBrowser` |
| 样式注入 id 变更 | 升级后旧样式节点残留，出现双份规则 | `injectStyle` 注册表按 id 复用；迁移时同一分支删除旧节点逻辑；类名保持不变 |
| 直接访问 `document` 导致 Node/SSR 构建失败 | 使用方打包报错 | 所有 DOM 访问延后到构造与实例方法内，入口统一 `isBrowser` 守卫 |
| `update()` 全量重建引入新的监听泄漏 | 与现状相同的隐患 | 生命周期统一收敛到 `AbortController` + `#timers`，单测覆盖 |
| 站点仍引用旧插件文件 | 双份实现并存 | 迁移步骤写死“先改引用再删文件”，并 grep 全站确认无残留引用 |
| 包名被抢注 | 无法发布 | 已核对 `ew-viewer` / `ew-auto-image` 在 registry 上 404 |

## 12. 任务拆解（按依赖顺序）

1. 初始化 monorepo：`pnpm-workspace.yaml`、根 `package.json`、`tsconfig.base.json`、`.npmrc`、`.gitignore`。
2. 两包各加 `@ew-color-picker/utils@^2.0.16` 依赖，并实现 `src/internal/` 适配层（`template.ts` / `style.ts`）+ 单测。
3. 迁移 `packages/viewer`：搬代码 → 去继承改具名导入 → 拆 `viewer.css` → 修 P0 图片测量与生命周期 → 补 `zIndex`/`injectStyle`/`styleNonce` → 类型整理。
4. 迁移 `packages/auto-image`：同上，额外修 `update()` 的 url 同步与多实例渲染判断。
5. 每包 `vite.config.ts` + `vite.config.iife.ts` + `tsconfig.json` + `package.json`（exports/files/sideEffects），产出三种格式与 d.ts。
6. 写 `playground/` 六个场景页面，跑通人工回归。
7. 补两包 README 与根 README。
8. 构建校验（外部引用仅 utils、无私有包类型残留、ESM 与 IIFE 体积达标）。
9. 发布 `0.0.1`，打 tag。
10. website-doc 切到 `link:` → 改两处 import → 删旧插件 → 按回归清单验证 → 切换正式版本号。
