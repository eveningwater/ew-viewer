<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import OnlinePlayground from "./OnlinePlayground.vue";

const { lang } = useData();
const isZh = computed(() => lang.value.startsWith("zh"));

const html = computed(
  () => `<link rel="stylesheet" href="https://unpkg.com/ew-auto-image/dist/style.css" />
<script src="https://unpkg.com/ew-auto-image/dist/index.iife.js"><\/script>

<div id="host" class="host"></div>
<p>${
    isZh.value
      ? "长图被裁成 16:9，鼠标移入后局部放大跟随。"
      : "The long image is cropped to 16:9; hover to zoom a region that follows the cursor."
  }</p>`
);

const css = `body { margin: 0; padding: 24px; font: 14px/1.6 -apple-system, sans-serif; }
.host {
  width: 320px;
  overflow: hidden;
  border-radius: 8px;
}`;

const js = `new EWAutoImage(
  "https://picsum.photos/seed/ew-auto-image/600/2400",
  { scale: 16 / 9, alt: "long image" },
  document.querySelector("#host")
);`;
</script>

<template>
  <OnlinePlayground :html="html" :css="css" :js="js" height="520px" />
</template>
