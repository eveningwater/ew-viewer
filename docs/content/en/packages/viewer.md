---
title: ew-viewer
---


Image viewer with zoom, rotate, flip, fullscreen, thumbnails and a seamless sliding carousel. One peer dependency: `@ew-color-picker/utils`.

## Install

```bash
pnpm add ew-viewer
```

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";
```

## Basic usage

```ts
const viewer = new EWViewer({
  img: ["/a.png", "/b.png", "/c.png"],
  previewMode: "img",
});

viewer.viewImage();    // open the first image
viewer.viewImage(1);   // open the second image
viewer.destroy();      // unbind listeners, clear timers, remove nodes
```

The constructor accepts four shapes:

```ts
new EWViewer("/a.png");
new EWViewer(document.querySelector("img")!);
new EWViewer(["/a.png", "/b.png"]);
new EWViewer({ img: ["/a.png"], previewMode: "bg" });
```

## Online example

<Demo name="viewer-basic" title="Open the preview layer" />

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `img` | `string \| HTMLImageElement \| (string \| HTMLImageElement)[]` | - | Image URL or element, required |
| `container` | `HTMLElement \| string` | `document.body` | Mount container of the viewer |
| `previewMode` | `'bg' \| 'img'` | `'bg'` | Render as background image or `<img>` |
| `isClickOutside` | `boolean` | `true` | Close when clicking the mask |
| `showCloseBtn` | `boolean` | `true` | Show the close button |
| `showCloseBtnIcon` | `string` | Built-in SVG | Close button content |
| `closeTime` | `number` | `200` | Open/close animation delay (ms) |
| `zoomOnWheeling` | `boolean` | `true` | Enable wheel zoom |
| `autoSize` | `boolean` | `true` | Recalculate size on window resize |
| `minImageRatio` / `maxImageRatio` | `number` | `0.1` / `1` | Zoom ratio range |
| `imageRatio` | `number` | `0.9` | Initial zoom ratio |
| `showToolBar` | `boolean` | `true` | Show the toolbar |
| `currentImageIndex` | `number` | `0` | Initial image index |
| `autoOpen` | `boolean` | `false` | Open automatically after render |
| `loop` | `boolean` | `true` | Loop head to tail; switching is a slide transition, seamless at both ends |
| `interval` | `number` | `5000` | Carousel interval (ms) |
| `minRotate` / `maxRotate` | `number` | `-Infinity` / `Infinity` | Rotation limits |
| `zIndex` | `number` | `2000` | Viewer z-index, also configurable via the `--ew-viewer-z-index` CSS variable |
| `zoomInIcon` / `zoomOutIcon` | `string` | Built-in SVG | Zoom button content |
| `oneToOneIcon` / `resetIcon` | `string` | Built-in SVG | 1:1 and reset button content |
| `rotateLeftIcon` / `rotateRightIcon` | `string` | Built-in SVG | Rotate button content |
| `flipLeftIcon` / `flipRightIcon` | `string` | Built-in SVG | Flip button content |
| `prevIcon` / `nextIcon` | `string` | Built-in SVG | Previous / next button content |
| `playIcon` / `pauseIcon` | `string` | Built-in SVG | Play / pause button content |
| `fullscreenIcon` | `string` | Built-in SVG | Fullscreen button content |

## Methods

| Method | Description |
| --- | --- |
| `viewImage(index?)` | Open the viewer, optionally at a given index |
| `open(time?)` | Show the viewer; `time` overrides `closeTime` |
| `close(time?)` | Close the viewer and reset rotation/flip |
| `update()` | Rebuild the viewer with the latest constructor options |
| `destroy()` | Fully destroy: unbind listeners, clear timers, remove nodes; safe to call repeatedly |
| `requestFullscreen()` | Enter browser fullscreen |
| `exitFullscreen()` | Exit browser fullscreen |
| `resetImage()` | Reset rotation, flip and zoom of the current image |

## Carousel

With `loop: true` (the default) the ends join seamlessly: the track holds a cloned slide at both ends, and after sliding across the boundary it is silently repositioned, so there is no visible jump. Combine `autoOpen: true` with `interval` to start playing automatically; the toolbar play/pause button toggles `isPlaying`, and switching manually restarts the interval.

```ts
new EWViewer({
  img: ["/a.png", "/b.png", "/c.png"],
  autoOpen: true,
  interval: 3000,
}).viewImage();
```

## FAQ

**Styles are missing?**
Since 0.0.1 the package no longer injects a `<style>` tag. Import `ew-viewer/style.css` yourself (or load `dist/style.css` for the IIFE build).

**Import fails under SSR / Node?**
All DOM access happens inside the constructor and instance methods; outside a browser the constructor logs a warning and returns early.

**Multiple instances in one container?**
Each instance owns its own root node; `destroy()` only removes its own node.

**Do I need to install `@ew-color-picker/utils`?**
Yes, it is a peer dependency (`^2.0.26` since 0.0.3); npm 7+ and pnpm 8+ install it automatically, and existing `ew-color-picker` users share the same copy.

**Clicking the empty area around the image does not close the viewer?**
That was fixed in 0.0.3: the fitted image box no longer takes the hit area, so clicks on the padding close the viewer while clicks on the image itself do not.