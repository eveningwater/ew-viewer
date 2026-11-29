<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useData } from "vitepress";

const props = withDefaults(
  defineProps<{
    html: string;
    css?: string;
    js: string;
    height?: string;
  }>(),
  { css: "", height: "460px" }
);

const { lang } = useData();
const isZh = computed(() => lang.value.startsWith("zh"));

const host = ref<HTMLElement | null>(null);
const status = ref<"loading" | "ready" | "error">("loading");
let dispose: (() => void) | null = null;

onMounted(async () => {
  if (!host.value) {
    return;
  }
  try {
    const { createEditor } = await import("ew-iframe-editor");
    const result = createEditor({
      container: host.value,
      // ew-iframe-editor 会把 iframeStyle 注入到宿主页面的 <head>，
      // 它的默认样式包含 body,html{overflow:hidden}，会让整个文档无法滚动，
      // 这里只保留 iframe 自身尺寸相关的规则
      iframeStyle: `
        .online-playground .ew-iframe {
          display: block;
          width: 100%;
          height: 100%;
          border: 0;
        }
      `,
      code: {
        html: props.html,
        css: props.css,
        js: props.js,
      },
      onLoad: () => {
        status.value = "ready";
      },
      onError: () => {
        status.value = "error";
      },
    });
    dispose = result.destroy;
  } catch {
    status.value = "error";
  }
});

onBeforeUnmount(() => dispose?.());
</script>

<template>
  <div class="online-playground" :style="{ height }">
    <div ref="host" class="online-playground__host"></div>
    <p v-if="status === 'loading'" class="online-playground__tip">
      {{ isZh ? "在线编辑器加载中…" : "Loading the online editor…" }}
    </p>
    <p v-else-if="status === 'error'" class="online-playground__tip">
      {{
        isZh
          ? "在线编辑器加载失败，请检查网络后刷新。"
          : "Failed to load the online editor. Check your network and refresh."
      }}
    </p>
  </div>
</template>

<style scoped>
.online-playground {
  position: relative;
}

.online-playground__host {
  height: 100%;
}

.online-playground__tip {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  background: var(--vp-c-bg-soft);
}
</style>
