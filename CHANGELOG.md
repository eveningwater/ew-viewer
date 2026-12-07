# Changelog

English | [简体中文](./CHANGELOG.zh-CN.md)

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and both packages follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html) with a shared version number.

> The package sources now live in [`ew-solid-ui`](https://github.com/eveningwater/ew-solid-ui), which is where releases are cut. This file keeps the history up to `0.0.2`; this repository only maintains the documentation site and playground from here on.

## [Unreleased]

### Docs

- Rebuilt the documentation site with [`ew-solid-press`](https://www.npmjs.com/package/ew-solid-press) `0.0.6-beta.5`, replacing the VitePress setup; markdown now lives in `docs/content/{en,zh}` and live examples are Solid demo components.
- Added a friends-links block to the navigation dropdown and footer: `ew-solid-ui`, `ew-color-picker`, `ew-solid-press`.
- Code blocks now use the Shiki `vitesse-light` / `vitesse-dark` themes and ship a copy button, injected through the local `docs/plugins/code-block.ts` plugin. Demo sources get a lightweight TSX tokenizer and share the same copy button.
- The viewer demo no longer auto-opens the preview layer when a docs page loads.
- Code blocks use Shiki with the `vitesse-light` / `vitesse-dark` themes and a hover copy button.
- The `ew-viewer` demo no longer opens the preview layer on page load; it only opens from the buttons.
- The docs and playground now consume `ew-viewer@^0.0.3` (peer `@ew-color-picker/utils@^2.0.26`).

## [0.0.2] - 2026-12-01

### ew-auto-image

#### Changed

- Hover now pans the long image in two dimensions inside the fixed frame (cursor x/y maps to `object-position` x/y); the image keeps its scale.

#### Removed

- The `direction` option.
- The darkening overlay on hover; only the bottom progress bar remains.

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.23` for both packages.

## [0.0.1] - 2026-11-29

First public release of `ew-viewer` and `ew-auto-image`, extracted into standalone npm packages from the legacy `ewViewer` / `ewAutoImage` plugins.

### ew-viewer

#### Added

- `zIndex` option to control the viewer stacking order; also available as the `--ew-viewer-z-index` CSS variable.
- Seamless sliding carousel: images live on a flex track with cloned first/last slides, so looping never jumps.

#### Changed

- Styles are no longer injected at runtime. Import `ew-viewer/style.css` (or link `dist/style.css`) yourself; `injectStyle` / `styleNonce` were removed.
- `destroy()` now performs a full teardown: it unbinds `window` listeners and clears every timer.
- Image measuring loads once and is aligned by **index**, so out-of-order loads no longer swap sizes or rotations.
- Multiple instances in one container no longer overwrite each other; events are detected through `data-ew-role` instead of className matching.
- Flipping is a simple toggle, with the same visual behaviour as before.
- Switching images animates along the track instead of fading.

#### Fixed

- The image array no longer grows on every `update()`.
- Rotation/flip state no longer leaks between images when loads complete out of order.

See [packages/viewer/CHANGELOG.md](./packages/viewer/CHANGELOG.md) for details.

### ew-auto-image

#### Added

- `scale`, `alt` and `direction` options, exposed as public types.
- ESM, CJS and IIFE builds plus `d.ts`, and a standalone `style.css`.

#### Changed

- Styles are no longer injected at runtime. Import `ew-auto-image/style.css` (or link `dist/style.css`) yourself; `injectStyle` / `styleNonce` were removed.
- `update()` now syncs the internal `url`, so later renders no longer reuse the old address.
- Every long image in a container is rendered; the plugin no longer skips the rest once one `.ew-auto-image-item` exists.
- The hover layer uses `display: block` instead of `initial`, so the `div` is no longer treated as inline.
- `destroy()` also unbinds events and clears the `mouseleave` delay timer.

See [packages/auto-image/CHANGELOG.md](./packages/auto-image/CHANGELOG.md) for details.
