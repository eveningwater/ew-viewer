import { onCleanup, onMount } from "solid-js";
import EWViewer from "ew-viewer";
import "ew-viewer/style.css";

/** 站点部署在子路径时也要取到 public 下的图片 */
const asset = (name: string) => `${import.meta.env.BASE_URL}${name}`;

const images = [asset("long.jpg"), asset("wide.jpg")];

export default function ViewerBasic() {
  let host!: HTMLDivElement;
  let viewer: EWViewer | undefined;

  onMount(() => {
    viewer = new EWViewer({ img: images, container: host, previewMode: "img" });
    viewer.viewImage(0);
  });

  onCleanup(() => viewer?.destroy());

  return (
    <div class="demo-viewer">
      <div class="demo-viewer__actions">
        <button type="button" class="ew-doc-btn ew-doc-btn--primary" onClick={() => viewer?.viewImage(0)}>
          Open long image
        </button>
        <button type="button" class="ew-doc-btn ew-doc-btn--secondary" onClick={() => viewer?.viewImage(1)}>
          Open wide image
        </button>
      </div>
      <div ref={host} />
    </div>
  );
}