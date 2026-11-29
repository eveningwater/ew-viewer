<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import OnlinePlayground from "./OnlinePlayground.vue";

const { lang } = useData();
const isZh = computed(() => lang.value.startsWith("zh"));

const html = computed(
  () => `<link rel="stylesheet" href="https://unpkg.com/ew-viewer/dist/style.css" />
<script src="https://unpkg.com/ew-viewer/dist/index.iife.js"><\/script>

<button id="open">${isZh.value ? "打开预览" : "Open viewer"}</button>
<p>${
    isZh.value
      ? "预览层内可以缩放、旋转、翻转、全屏，缩略图与自动轮播也会一并渲染。"
      : "The viewer supports zoom, rotate, flip and fullscreen, plus thumbnails and carousel."
  }</p>`
);

const css = `body { margin: 0; padding: 24px; font: 14px/1.6 -apple-system, sans-serif; }
button {
  padding: 6px 14px;
  border: 1px solid #d0d3d6;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
}
button:hover { border-color: #3370ff; color: #3370ff; }`;

const js = `const images = [
  "https://picsum.photos/seed/ew-viewer-1/1200/800",
  "https://picsum.photos/seed/ew-viewer-2/900/1200",
  "https://picsum.photos/seed/ew-viewer-3/1600/900"
];

const viewer = new EWViewer({
  img: images,
  previewMode: "img",
  interval: 3000
});

document.querySelector("#open").addEventListener("click", () => {
  viewer.viewImage();
});`;
</script>

<template>
  <OnlinePlayground :html="html" :css="css" :js="js" height="520px" />
</template>
