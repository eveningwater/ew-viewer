# ew-auto-image

A plugin that auto-crops long images and zooms a region on hover. The only runtime dependency is `@ew-color-picker/utils`.

## Install

```bash
pnpm add ew-auto-image
```

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";
```

## Basic usage

```ts
new EWAutoImage(
  "/long.png",
  { scale: 16 / 9, alt: "long image" },
  document.querySelector(".host")!
);
```

The constructor signature is `new EWAutoImage(url?, options?, container?)`:

- `url`: address of the long image
- `options`: cropping and interaction settings
- `container`: mount container, an element or a selector; defaults to `document.body`

One container can hold multiple instances; each renders its own `.ew-auto-image-item` without overwriting the others.

## Online example

::: tip Note
The online examples load the published bundles from unpkg, so they need network access and a published version on npm.
:::

<AutoImagePlayground />

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | Aspect ratio (not a zoom factor); determines the crop height |
| `alt` | `string` | `'图片加载中'` | Image `alt` |
| `direction` | `'vertical' \| 'horizontal'` | `'vertical'` | Axis followed by the hover zoom |

## Methods

| Method | Description |
| --- | --- |
| `update(url, options?)` | Update the image URL and options, syncing the internal `url` |
| `destroy()` | Unbind events, clear timers and remove the node |

## Behaviour

- `scale` drives the crop: the preview height is `width / scale`, and the long image is cropped with `object-fit: cover`.
- On hover a full-size copy of the long image is overlaid; `direction` controls the axis: `vertical` follows the horizontal cursor position only, `horizontal` follows the vertical position only.
- The zoom layer hides 100ms after the pointer leaves, avoiding flicker while moving.
- The bottom progress bar width equals the horizontal percentage, hinting which part of the long image is visible.

## FAQ

**The hover zoom does not follow the cursor?**
`direction` controls the axis: `vertical` follows the horizontal direction only, `horizontal` follows the vertical direction only.

**Styles are missing?**
The package does not inject styles at runtime. Import `ew-auto-image/style.css` yourself (or load `dist/style.css` for the IIFE build).

**SSR / Node environment?**
The constructor checks for a browser environment; elsewhere it logs a warning and returns without touching DOM APIs.
