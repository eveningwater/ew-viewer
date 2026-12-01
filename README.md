# ew-viewer / ew-auto-image

![npm ew-viewer](https://img.shields.io/npm/v/ew-viewer)
![npm ew-auto-image](https://img.shields.io/npm/v/ew-auto-image)
![npm downloads](https://img.shields.io/npm/dm/ew-viewer)
![license](https://img.shields.io/npm/l/ew-viewer)
![build](https://img.shields.io/github/actions/workflow/status/eveningwater/ew-viewer/ci.yml?branch=main)
![typescript](https://img.shields.io/badge/TypeScript-5-3178C6)
![stars](https://img.shields.io/github/stars/eveningwater/ew-viewer?style=social)

**English | [中文](./README.zh-CN.md)**

Two vanilla-TS image display packages, developed as a pnpm monorepo. No UI framework and no bundled runtime dependency: `ew-viewer` is a full preview layer, `ew-auto-image` crops long or wide images into a fixed frame and pans them on hover.

**[Playground →](https://eveningwater.github.io/ew-viewer/playground/)** · **[Documentation](https://eveningwater.github.io/ew-viewer/)** · **[Changelog](https://eveningwater.github.io/ew-viewer/changelog.html)**

`ew-auto-image`: the long poster is cropped to 16:9 and pans with the cursor

![ew-auto-image hover pan](./docs/public/demo-auto-image.gif)

`ew-viewer`: preview layer with wheel zoom, toolbar, thumbnails and a seamless carousel

![ew-viewer preview layer](./docs/public/demo-viewer.gif)

```bash
pnpm add ew-viewer ew-auto-image
```

Latest release: `0.0.2` · [Changelog](https://eveningwater.github.io/ew-viewer/changelog.html)

- Documentation: https://eveningwater.github.io/ew-viewer/
- Chinese docs: https://eveningwater.github.io/ew-viewer/zh/
- Playground: https://eveningwater.github.io/ew-viewer/playground/
- Changelog: https://eveningwater.github.io/ew-viewer/changelog.html
- Repository: https://github.com/eveningwater/ew-viewer
- My website: https://www.eveningwater.com

## Features

- **Two focused packages** — `ew-viewer` for the preview layer, `ew-auto-image` for long / wide image cropping; use either or both
- **Framework agnostic** — plain DOM, mountable from Vue, React, Svelte or any other framework
- **Viewer interactions** — wheel zoom, toolbar zoom / rotate / flip / fullscreen, thumbnails, seamless sliding carousel, `zIndex` control
- **Automatic cropping** — `scale` drives the crop ratio through `padding-bottom`, so any aspect ratio works without distortion
- **Two-dimensional panning** — hovering a cropped image pans it in both axes (cursor x/y → `object-position` x/y) without zooming, and a bottom progress bar hints the visible part
- **No runtime style injection** — every package ships `style.css` that you import once; CSP friendly
- **Instance isolation** — several instances can live in the same container without overwriting each other
- **Clean teardown** — `destroy()` aborts listeners through an `AbortController` and clears every timer
- **Fully typed** — written in TypeScript, ships `d.ts`; ESM / CJS / IIFE outputs
- **One shared peer dependency** — `@ew-color-picker/utils`, reused automatically when a project already uses `ew-color-picker`

## Packages

| Package | Responsibility | Output |
| --- | --- | --- |
| [`ew-viewer`](./packages/viewer) | Preview layer: zoom, rotate, flip, fullscreen, thumbnails, carousel | ESM / CJS / IIFE + `d.ts` + `style.css` |
| [`ew-auto-image`](./packages/auto-image) | Crops long or wide images and pans them inside a fixed frame on hover | ESM / CJS / IIFE + `d.ts` + `style.css` |

## Install

```bash
pnpm add ew-viewer          # preview layer
pnpm add ew-auto-image      # cropped image with hover panning
```

Both packages keep `@ew-color-picker/utils` external in the ESM / CJS builds, so it is installed once and shared with `ew-color-picker`; only the IIFE build inlines it.

Styles are **not** injected at runtime — import the stylesheet once per document:

```ts
import "ew-viewer/style.css";
import "ew-auto-image/style.css";
```

## Quick start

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

viewer.viewImage(1); // open the second image
viewer.close(); // close and reset rotation / flip
viewer.destroy(); // unbind listeners, clear timers, remove nodes
```

The first argument can also be a URL, an `img` element or an array of both:

```ts
new EWViewer("/a.png").viewImage();
new EWViewer(document.querySelector("img")!).viewImage();
new EWViewer([img1, img2]).viewImage();
```

#### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `img` | `string \| HTMLImageElement \| (string \| HTMLImageElement)[]` | - | Image URL or element |
| `container` | `HTMLElement \| string` | `document.body` | Mount container of the viewer |
| `previewMode` | `'bg' \| 'img'` | `'bg'` | Render as background image or `<img>` |
| `isClickOutside` | `boolean` | `true` | Close when clicking the mask |
| `showCloseBtn` | `boolean` | `true` | Show the close button |
| `closeTime` | `number` | `200` | Open / close animation delay (ms) |
| `zoomOnWheeling` | `boolean` | `true` | Enable wheel zoom |
| `autoSize` | `boolean` | `true` | Recalculate size on window resize |
| `minImageRatio` / `maxImageRatio` | `number` | `0.1` / `1` | Zoom ratio range |
| `imageRatio` | `number` | `0.9` | Initial zoom ratio |
| `showToolBar` | `boolean` | `true` | Show the toolbar |
| `currentImageIndex` | `number` | `0` | Initial image index |
| `autoOpen` | `boolean` | `false` | Open automatically after render |
| `loop` | `boolean` | `true` | Loop head to tail; switching slides, seamless at both ends |
| `interval` | `number` | `5000` | Carousel interval (ms) |
| `minRotate` / `maxRotate` | `number` | `-Infinity` / `Infinity` | Rotation limits |
| `zoomInIcon` and 12 icon options | `string` | Built-in SVG | Custom icon HTML |
| `zIndex` | `number` | `2000` | Viewer z-index; also configurable via the `--ew-viewer-z-index` CSS variable |

#### Methods

| Method | Description |
| --- | --- |
| `viewImage(index?)` | Open the viewer at a given index |
| `open(time?)` | Show the viewer |
| `close(time?)` | Close the viewer and reset rotation / flip |
| `update()` | Rebuild the viewer with the latest constructor options |
| `destroy()` | Fully destroy; safe to call repeatedly |

### ew-auto-image

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";

new EWAutoImage(
  "/long.png",
  { scale: 16 / 9, alt: "long image" },
  document.querySelector(".host")!
);
```

The signature is `new EWAutoImage(url?, options?, container?)`; `container` accepts an element or a selector and defaults to `document.body`. One container can hold several instances — each renders its own `.ew-auto-image-item`.

```ts
const image = new EWAutoImage("/long.png", {}, ".host");
image.update("/wide.png", { scale: 4 / 3 });
image.destroy();
```

#### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | Aspect ratio (not a zoom factor); determines the crop height |
| `alt` | `string` | `'图片加载中'` | Image `alt` |

#### Methods

| Method | Description |
| --- | --- |
| `update(url, options?)` | Update the image URL and options, syncing the internal `url` |
| `destroy()` | Unbind events, clear timers and remove the node |

#### Behaviour

- `scale` drives the crop: the frame height is `width / scale`, and the image is fitted with `object-fit: cover`.
- On hover a full copy of the image is overlaid and panned in two dimensions: the cursor x/y maps to `object-position` x/y, so both axes follow while the frame keeps its size and the image is not zoomed.
- The overlay hides 100 ms after the pointer leaves, which avoids flicker when moving between children.
- The bottom progress bar width equals the vertical percentage, hinting which part of the image is visible.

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

The IIFE builds expose the `EWViewer` and `EWAutoImage` globals.

## Bundle size

JS figures are the ESM build as published; the shared peer dependency is external in the ESM / CJS builds and inlined only in the IIFE build.

| Package | Asset | Size | Gzipped |
| --- | --- | --- | --- |
| `ew-viewer` | `dist/index.js` | 29.1 KB | **8.7 KB** |
| `ew-viewer` | `dist/style.css` | 3.2 KB | 1.0 KB |
| `ew-auto-image` | `dist/index.js` | 4.1 KB | **1.8 KB** |
| `ew-auto-image` | `dist/style.css` | 1.7 KB | 0.5 KB |

## Peer dependency

Both packages declare `@ew-color-picker/utils@^2.0.23` as a peer dependency. It provides the DOM helpers (`$`, `checkContainer`, `getRect`, `on` with `{ signal }`) and `createConsoleLogger`. npm 7+ and pnpm 8+ install peer dependencies automatically, and projects that already use `ew-color-picker` share the same copy.

## Structure

```
packages/viewer       # ew-viewer
packages/auto-image   # ew-auto-image
playground            # local demo app, not published
docs                  # VitePress site (English by default, Chinese under /zh)
```

Inside each package:

```
src/index.ts        # entry: default export + named exports + types
src/*.ts            # implementation
src/*.css           # style source, copied to dist/style.css on build
src/internal/       # local helpers: template.ts
src/__tests__/      # vitest + jsdom unit tests
```

## Development

```bash
pnpm install
pnpm dev        # playground, http://localhost:5273
pnpm docs       # docs site (English /, Chinese /zh)
pnpm docs:build # build the docs site into docs/.vitepress/dist
pnpm site:build # build docs + playground into one static site
pnpm test       # unit tests for both packages
pnpm typecheck  # tsc --noEmit
pnpm build      # ESM/CJS + IIFE + d.ts + style.css
```

## Release

Both packages share one version number, starting at `0.0.1`. Pushing a `v*` tag triggers `.github/workflows/release.yml`, which publishes both packages to npm and creates the GitHub release:

```bash
pnpm test && pnpm build
git tag v0.0.2 && git push origin v0.0.2
```

Release notes live in [CHANGELOG.md](./CHANGELOG.md). The docs site is deployed by `.github/workflows/docs.yml` on every push to `main`.

## Conventions

- Always import helpers by name from `@ew-color-picker/utils`; `import *` is not allowed. Only `src/internal/` may contain local helper code.
- No runtime style injection: each package ships `style.css`, which consumers import themselves.
- Lifecycle work is bound to an instance-level `AbortController` plus a timer set, so nothing is left behind after `destroy()`.

## License

MIT License

---

**Author**: eveningwater  
**Repository**: https://github.com/eveningwater/ew-viewer
