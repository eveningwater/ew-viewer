import EWViewer from "ew-viewer";
import EWAutoImage from "ew-auto-image";
import "../../packages/viewer/src/viewer.css";
import "../../packages/auto-image/src/auto-image.css";

const app = document.querySelector<HTMLDivElement>("#app")!;

function svgImage(label: string, width: number, height: number, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${color}" />
    <text x="50%" y="50%" fill="#ffffff" font-size="${Math.round(
      Math.min(width, height) / 6
    )}" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const single = svgImage("1", 800, 500, "#3370ff");
const gallery = [
  svgImage("1", 900, 600, "#3370ff"),
  svgImage("2", 600, 900, "#14c9c9"),
  svgImage("3", 1200, 500, "#f54a45"),
];
/** 演示图放在 public/auto-image 下，构建进文档站时自动带上站点 base */
const assetUrl = (name: string) => `${import.meta.env.BASE_URL}auto-image/${name}`;
// 纵向长图（375 × 1140，窄长海报）
const longImage = assetUrl("long.jpg");
// 横向宽图（1122 × 300，比裁剪框宽很多）
const wideImage = assetUrl("wide.jpg");

function card(title: string, desc: string, onClick: () => void) {
  const el = document.createElement("div");
  el.className = "card";
  el.innerHTML = `<h2>${title}</h2><p>${desc}</p>`;
  const button = document.createElement("button");
  button.textContent = "打开";
  button.addEventListener("click", onClick);
  el.appendChild(button);
  app.appendChild(el);
  return el;
}

function sectionTitle(text: string) {
  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = text;
  app.appendChild(title);
}

function autoImageCard(
  title: string,
  desc: string,
  hint: string,
  setup: (host: HTMLDivElement) => void
) {
  const el = document.createElement("div");
  el.className = "card auto-image-card";
  el.innerHTML = `<h2>${title}</h2><p>${desc}</p>`;
  const host = document.createElement("div");
  host.className = "auto-image-host";
  const tip = document.createElement("span");
  tip.className = "auto-image-hint";
  tip.textContent = hint;
  host.appendChild(tip);
  el.appendChild(host);
  app.appendChild(el);
  setup(host);
}

let viewer: EWViewer | null = null;

card("单图预览", "传字符串地址，点击按钮打开预览层。", () => {
  if (!viewer) {
    viewer = new EWViewer({ img: single, previewMode: "img" });
  }
  viewer.viewImage();
});

card("多图预览", "三张图 + 缩略图切换 + 缩放 / 旋转 / 翻转 / 全屏。", () => {
  if (!viewer) {
    viewer = new EWViewer({ img: gallery, previewMode: "img" });
  } else {
    viewer.update();
  }
  viewer.viewImage();
});

card("背景模式", "previewMode: 'bg'，用 background-size 渲染。", () => {
  if (!viewer) {
    viewer = new EWViewer({ img: gallery, previewMode: "bg" });
  }
  viewer.update();
  viewer.viewImage();
});

card("自动轮播", "autoOpen + interval：无缝滑动轮播，首尾衔接不跳帧。", () => {
  new EWViewer({
    img: gallery,
    previewMode: "img",
    autoOpen: true,
    interval: 2000,
  }).viewImage();
});

card("自定义图标", "替换关闭 / 缩放图标为文字，验证图标配置透传。", () => {
  new EWViewer({
    img: single,
    previewMode: "img",
    zoomInIcon: "<span>+</span>",
    zoomOutIcon: "<span>-</span>",
    closeTime: 0,
    showCloseBtnIcon: "<b>×</b>",
  }).viewImage();
});

sectionTitle("ew-auto-image：长图裁剪 + hover 跟随平移");

autoImageCard(
  "纵向长图",
  "默认 scale 16/9，hover 时长图在固定框内跟随光标上下平移。",
  "纵向长图 · 悬停跟随光标平移",
  (host) => {
    new EWAutoImage(longImage, { alt: "纵向长图" }, host);
  }
);

autoImageCard(
  "横向宽图",
  "宽图比裁剪框更宽，hover 时左右平移查看两端。",
  "横向宽图 · 悬停跟随光标左右平移",
  (host) => {
    new EWAutoImage(wideImage, { alt: "横向宽图" }, host);
  }
);

autoImageCard(
  "自定义比例",
  "scale: 4/3，裁剪区域更高，纵向可平移的范围更大。",
  "自动裁剪 4:3 · 悬停跟随光标平移查看",
  (host) => {
    new EWAutoImage(longImage, { scale: 4 / 3, alt: "纵向长图" }, host);
  }
);

autoImageCard(
  "同容器多张",
  "同一容器创建两个实例，一纵一横，各自独立渲染与跟随。",
  "自动裁剪 · 长图 / 宽图各自跟随",
  (host) => {
    new EWAutoImage(longImage, { alt: "纵向长图" }, host);
    new EWAutoImage(wideImage, { scale: 4 / 3, alt: "横向宽图" }, host);
  }
);

autoImageCard(
  "update 换图",
  "点击按钮调用 update() 在长图与宽图之间切换。",
  "自动裁剪 · update 后按新比例重裁",
  (host) => {
    let current = longImage;
    const instance = new EWAutoImage(current, {}, host);
    const button = document.createElement("button");
    button.textContent = "切换图片";
    button.addEventListener("click", () => {
      current = current === longImage ? wideImage : longImage;
      instance.update(current, { scale: 16 / 9 });
    });
    host.after(button);
  }
);
