---
layout: home

hero:
  name: ew-viewer / ew-auto-image
  text: Image preview + long-image cropping
  tagline: Two lightweight image packages — a single peer dependency (@ew-color-picker/utils), styles imported by you.
  actions:
    - theme: primary
      text: Get started
      link: /guide/getting-started
    - theme: secondary
      text: ew-viewer API
      link: /packages/viewer
    - theme: ghost
      text: Playground
      link: https://eveningwater.github.io/ew-viewer/playground/

features:
  - title: ew-viewer
    details: Image viewer with zoom, rotate, flip, fullscreen, thumbnails and a seamless sliding carousel.
  - title: ew-auto-image
    details: Crop long or wide images to a ratio and pan them in two dimensions on hover.
  - title: Three builds
    details: ESM / CJS / IIFE plus d.ts for each package, with the stylesheet shipped separately as style.css.
  - title: One shared peer
    details: Both packages rely on @ew-color-picker/utils only, so projects using ew-color-picker reuse the same copy.
---