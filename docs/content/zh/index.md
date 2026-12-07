---
layout: home

hero:
  name: ew-viewer / ew-auto-image
  text: 图片预览 + 长图裁剪
  tagline: 两个轻量图片包，只依赖一个 peer 包 @ew-color-picker/utils，样式自行引入。
  actions:
    - theme: primary
      text: 快速开始
      link: /zh/guide/getting-started
    - theme: secondary
      text: ew-viewer API
      link: /zh/packages/viewer
    - theme: ghost
      text: Playground
      link: https://eveningwater.github.io/ew-viewer/playground/

features:
  - title: ew-viewer
    details: 图片预览层，支持缩放、旋转、翻转、全屏、缩略图与无缝滑动轮播。
  - title: ew-auto-image
    details: 长图 / 宽图按比例裁剪进固定框，hover 时二维跟随光标平移。
  - title: 三种产物
    details: 每个包都提供 ESM / CJS / IIFE 与 d.ts，样式单独输出为 style.css。
  - title: 共用一个 peer
    details: 两个包都只依赖 @ew-color-picker/utils，已经用了 ew-color-picker 的项目会自动复用。
---