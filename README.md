# ew-viewer / ew-auto-image

English | [简体中文](./README.zh-CN.md)

Two standalone npm packages for image display, managed in a pnpm monorepo.

| Package | Description | Output |
| --- | --- | --- |
| [ew-viewer](./packages/viewer) | Image preview: zoom, rotate, flip, fullscreen, thumbnails, carousel | ESM / CJS / IIFE + d.ts |
| [ew-auto-image](./packages/auto-image) | Auto-crop long images + hover to zoom a region | ESM / CJS / IIFE + d.ts |

Both packages share one peer dependency, `@ew-color-picker/utils@^2.0.16`. It is never bundled into the ESM/CJS builds, so projects already using `ew-color-picker` reuse the same copy; only the IIFE build inlines it.

## Structure

```
packages/viewer       # ew-viewer
packages/auto-image   # ew-auto-image
playground            # local demo app, not published
docs                  # VitePress site documenting the APIs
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
pnpm docs       # docs site, http://localhost:5173
pnpm docs:build # build the docs site into docs/.vitepress/dist
pnpm site:build # build docs + playground into one static site
pnpm test       # unit tests for both packages
pnpm typecheck  # tsc --noEmit
pnpm build      # ESM/CJS + IIFE + d.ts + style.css
```

## Release

```bash
pnpm test && pnpm build
pnpm release    # pnpm --filter "./packages/*" publish --access public
```

Both packages share one version number, starting at `0.0.1`; tag the release as `v0.0.1` afterwards. Release notes live in [CHANGELOG.md](./CHANGELOG.md).

## Conventions

- Always import helpers by name from `@ew-color-picker/utils`; `import *` is not allowed. Only `src/internal/` may contain local helper code.
- No runtime style injection: each package ships `style.css`, which consumers import themselves.
- Lifecycle work is bound to an instance-level `AbortController` plus a timer set, so nothing is left behind after `destroy()`.
