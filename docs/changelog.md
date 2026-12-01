# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and both packages share one version number under [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> The package sources now live in [`ew-solid-ui`](https://github.com/eveningwater/ew-solid-ui), which is where releases are cut. This page keeps the history up to `0.0.2`.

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

First public release of `ew-viewer` and `ew-auto-image`, split out of the legacy `ewViewer` / `ewAutoImage` plugins into standalone npm packages.

### ew-viewer

#### Added

- `zIndex` option (also `--ew-viewer-z-index`); seamless sliding carousel with cloned first/last slides.
- ESM / CJS / IIFE bundles, `d.ts` and a standalone `style.css`.

#### Changed

- No runtime style injection — import `ew-viewer/style.css` (or link `dist/style.css`); `injectStyle` / `styleNonce` removed.
- `destroy()` now fully tears down listeners and timers.
- Image measuring loads once and aligns by index; multiple instances per container are independent.
- Image switching slides along a track instead of fading.

#### Fixed

- `update()` no longer grows the image array; rotation/flip state no longer mismatches on out-of-order loads.

### ew-auto-image

#### Added

- `scale`, `alt`, `direction` options; ESM / CJS / IIFE bundles, `d.ts` and a standalone `style.css`.

#### Changed

- No runtime style injection — import `ew-auto-image/style.css` (or link `dist/style.css`); `injectStyle` / `styleNonce` removed.
- `update()` syncs the internal URL; every long image in a container renders; hover layer uses `display: block`.
- `destroy()` unbinds events and clears the `mouseleave` timer.

#### Fixed

- Multiple instances in one container no longer overwrite each other, and the hover zoom hides reliably.

Full details: [ew-viewer](/packages/viewer), [ew-auto-image](/packages/auto-image).
