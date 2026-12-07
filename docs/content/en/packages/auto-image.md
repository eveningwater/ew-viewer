---
title: ew-auto-image
---


A plugin that auto-crops long or wide images and pans them inside a fixed frame on hover. One peer dependency: `@ew-color-picker/utils`.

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

Vertical long image — the cursor moves up and down:

<Demo name="auto-image-long" title="Tall image, vertical panning" />

Wide image — the cursor moves left and right:

<Demo name="auto-image-wide" title="Wide image, horizontal panning" />

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | Aspect ratio (not a zoom factor); determines the crop height |
| `alt` | `string` | `'图片加载中'` | Image `alt` |

## Methods

| Method | Description |
| --- | --- |
| `update(url, options?)` | Update the image URL and options, syncing the internal `url` |
| `destroy()` | Unbind events, clear timers and remove the node |

## Behaviour

- `scale` drives the crop: the preview height is `width / scale`, and the image is cropped with `object-fit: cover`.
- On hover a full-size copy of the image is overlaid and panned in two dimensions: the cursor's x/y position maps to `object-position` x/y, so moving horizontally and vertically reveals the matching part. The frame keeps its size, the image is not zoomed.
- The overlay hides 100ms after the pointer leaves, avoiding flicker while moving.
- The bottom progress bar width equals the vertical percentage, hinting which part of the image is visible.

## FAQ

**The image does not follow the cursor?**
Make sure the stylesheet is imported; without `.ew-auto-image-item-show` rules the overlay is visible from the start and nothing pans.

**Styles are missing?**
The package does not inject styles at runtime. Import `ew-auto-image/style.css` yourself (or load `dist/style.css` for the IIFE build).

**SSR / Node environment?**
The constructor checks for a browser environment; elsewhere it logs a warning and returns without touching DOM APIs.