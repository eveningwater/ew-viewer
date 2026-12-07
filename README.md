# ew-viewer / ew-auto-image · docs & playground

![npm ew-viewer](https://img.shields.io/npm/v/ew-viewer)
![npm ew-auto-image](https://img.shields.io/npm/v/ew-auto-image)
![license](https://img.shields.io/npm/l/ew-viewer)
![docs](https://img.shields.io/github/actions/workflow/status/eveningwater/ew-viewer/docs.yml?branch=main&label=deploy)

**English | [中文](./README.zh-CN.md)**

This repository hosts the **documentation site and playground** for two vanilla-TS image packages. The package sources have moved to [`ew-solid-ui`](https://github.com/eveningwater/ew-solid-ui); the published npm packages keep the same names and API.

**[Documentation](https://eveningwater.github.io/ew-viewer/)** · **[Playground](https://eveningwater.github.io/ew-viewer/playground/)** · **[中文文档](https://eveningwater.github.io/ew-viewer/zh/)**

| Package | What it does |
| --- | --- |
| [`ew-viewer`](https://www.npmjs.com/package/ew-viewer) | Image preview layer: wheel zoom, rotate, flip, fullscreen, thumbnails, seamless carousel |
| [`ew-auto-image`](https://www.npmjs.com/package/ew-auto-image) | Crops long or wide images into a fixed frame and pans them in two dimensions on hover |

`ew-auto-image`: the long poster is cropped to 16:9 and pans with the cursor

![ew-auto-image hover pan](./docs/public/demo-auto-image.gif)

`ew-viewer`: preview layer with wheel zoom, toolbar, thumbnails and a seamless carousel

![ew-viewer preview layer](./docs/public/demo-viewer.gif)

## Usage

```bash
pnpm add ew-viewer ew-auto-image
```

```ts
import EWViewer from "ew-viewer";
import EWAutoImage from "ew-auto-image";
import "ew-viewer/style.css";
import "ew-auto-image/style.css";

new EWViewer({ img: ["/a.png", "/b.png"], loop: true }).viewImage(0);
new EWAutoImage("/long.png", { scale: 16 / 9 }, ".host");
```

Full option tables, methods and behaviour notes live in the docs site:

- [ew-viewer API](https://eveningwater.github.io/ew-viewer/packages/viewer.html)
- [ew-auto-image API](https://eveningwater.github.io/ew-viewer/packages/auto-image.html)
- [Getting started](https://eveningwater.github.io/ew-viewer/guide/getting-started.html)
- [Changelog](https://eveningwater.github.io/ew-viewer/changelog.html)

## What lives here

```
docs/                       # ew-solid-press site: English at /, Chinese at /zh
  ew-solid-press.config.ts  # nav, sidebar, footer and the friends-links block
  content/en, content/zh    # markdown pages per locale
  demos/                    # Solid demo components embedded with <Demo name="..." />
  public/                   # demo gifs and static images
playground/                 # standalone Vite demo, built into the docs site
```

The docs site is built with [`ew-solid-press`](https://www.npmjs.com/package/ew-solid-press) (latest beta). Its navigation and footer ship a **friends-links** block pointing at `ew-solid-ui`, `ew-color-picker` and `ew-solid-press`.

`playground` and `docs` install the **published** `ew-viewer` / `ew-auto-image` from npm, so the site always reflects the latest release. To preview unreleased local changes, link the packages from `ew-solid-ui` with `pnpm link` or temporarily add a `resolve.alias` in `playground/vite.config.ts`.

## Development

```bash
pnpm install
pnpm dev         # playground, http://localhost:5273
pnpm docs        # docs site dev server
pnpm docs:build  # ew-solid-press build
pnpm site:build  # docs + playground into docs/dist
```

## Deployment

`.github/workflows/docs.yml` builds `pnpm site:build` and publishes `docs/dist` to GitHub Pages on every push to `main`. Set the repository variable `SITE_BASE` to `/` when serving from a custom domain; project pages use `/<repo>/` by default.

Package releases are handled in [`ew-solid-ui`](https://github.com/eveningwater/ew-solid-ui).

## License

MIT License

---

**Author**: eveningwater  
**Docs**: https://eveningwater.github.io/ew-viewer/