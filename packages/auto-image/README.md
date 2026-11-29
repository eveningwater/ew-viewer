# ew-auto-image

English | [简体中文](./README.zh-CN.md)

A plugin that auto-crops long images and zooms a region on hover. One peer dependency: `@ew-color-picker/utils@^2.0.16`.

Release notes live in [CHANGELOG.md](./CHANGELOG.md).

## Install

```bash
npm i ew-auto-image
```

## Quick start

### ESM

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";

new EWAutoImage(
  "https://example.com/long.png",
  { scale: 16 / 9, alt: "long image" },
  document.querySelector(".host")!
);
```

One container can hold multiple instances; each renders its own `.ew-auto-image-item` without overwriting the others.

### CDN

```html
<link rel="stylesheet" href="https://unpkg.com/ew-auto-image/dist/style.css" />
<script src="https://unpkg.com/ew-auto-image/dist/index.iife.js"></script>
<script>
  new EWAutoImage("/long.png", {}, document.body);
</script>
```

ESM and CJS builds keep `@ew-color-picker/utils` external (shared with `ew-color-picker`); the IIFE build inlines it and exposes the `EWAutoImage` global.

### Styles

The package does **not** inject styles at runtime, so you need to import the CSS yourself:

```ts
import "ew-auto-image/style.css";
```

With the CDN build, use the `<link>` shown above to load `dist/style.css`. Import it once per document: it is shared by all instances and is not removed by `destroy()`.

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

## Differences from the legacy plugin

- **Removed** runtime style injection and the `injectStyle` / `styleNonce` options; styles are imported statically via `ew-auto-image/style.css`, and the injected `ew-auto-image-style` node no longer exists.
- `update()` syncs the internal `url`, so later `render()` calls no longer reuse the old address.
- All long images in one container are rendered, instead of being skipped once any `.ew-auto-image-item` exists.
- The hover layer uses `display: block` instead of `initial`, so a `div` is no longer treated as inline.
- `destroy()` now also unbinds events and clears the `mouseleave` delay timer.

## FAQ

**The hover zoom does not follow the cursor?**
`direction` controls the axis: `vertical` follows the horizontal direction only, `horizontal` follows the vertical direction only — same as the legacy plugin.

**SSR / Node environment?**
The constructor checks for a browser environment; elsewhere it logs a warning and returns without touching DOM APIs.
