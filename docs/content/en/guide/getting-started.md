---
title: Getting started
---

The two packages are independent — install whichever one you need.

## Install

```bash
# image viewer
pnpm add ew-viewer

# long-image auto cropping
pnpm add ew-auto-image
```

Both packages share one peer dependency, `@ew-color-picker/utils` (installed automatically by npm 7+ / pnpm 8+), and require no UI framework.

## Import the styles

The packages do **not** inject styles at runtime, so you need to import a CSS file yourself:

```ts
import "ew-viewer/style.css";
import "ew-auto-image/style.css";
```

Styles are shared by all instances and only need to be imported once per document; `destroy()` does not remove them. With the IIFE build, load `dist/style.css` through a `<link>` instead.

## ew-viewer

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";

const viewer = new EWViewer({
  img: ["/a.png", "/b.png", "/c.png"],
  previewMode: "img",
});

// open the first image
viewer.viewImage();
```

You can also pass a URL, an `img` element or an array:

```ts
new EWViewer("/a.png").viewImage();
new EWViewer(document.querySelector("img")!).viewImage();
new EWViewer([img1, img2]).viewImage();
```

See the [ew-viewer API](/packages/viewer) for all options and methods.

## ew-auto-image

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";

new EWAutoImage(
  "/long.png",
  { scale: 16 / 9, alt: "long image" },
  document.querySelector(".host")!
);
```

One container can hold multiple instances; each renders its own node without overwriting the others.

See the [ew-auto-image API](/packages/auto-image) for all options and methods.

## CDN

```html
<link rel="stylesheet" href="https://unpkg.com/ew-viewer/dist/style.css" />
<script src="https://unpkg.com/ew-viewer/dist/index.iife.js"></script>
<script>
  new EWViewer("/a.png").viewImage();
</script>
```

```html
<link rel="stylesheet" href="https://unpkg.com/ew-auto-image/dist/style.css" />
<script src="https://unpkg.com/ew-auto-image/dist/index.iife.js"></script>
<script>
  new EWAutoImage("/long.png", {}, document.body);
</script>
```

The IIFE bundles inline `@ew-color-picker/utils`; the globals are `EWViewer` and `EWAutoImage`.

## Source and releases

The package sources live in [ew-solid-ui](https://eveningwater.github.io/ew-solid-ui/); this site is built from the docs and playground repository with [ew-solid-press](https://www.npmjs.com/package/ew-solid-press).

```bash
pnpm install
pnpm dev         # playground, http://localhost:5273
pnpm docs        # this docs site
pnpm site:build  # docs + playground into docs/dist
```