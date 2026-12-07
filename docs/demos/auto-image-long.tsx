import { onCleanup, onMount } from "solid-js";
import EWAutoImage from "ew-auto-image";
import "ew-auto-image/style.css";

/** 站点部署在子路径时也要取到 public 下的图片 */
const asset = (name: string) => `${import.meta.env.BASE_URL}${name}`;

export default function AutoImageLong() {
  let host!: HTMLDivElement;
  let image: EWAutoImage | undefined;

  onMount(() => {
    image = new EWAutoImage(asset("long.jpg"), { scale: 16 / 9, alt: "long image" }, host);
  });

  onCleanup(() => image?.destroy());

  // 示例容器是 flex 布局，不显式给宽度会被内容挤成 0
  return <div class="demo-auto-image" style={{ width: "100%", "max-width": "460px" }} ref={host} />;
}