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
const longImage = svgImage("长图", 375, 1600, "#7b61ff");
const longImage2 = svgImage("长图 2", 375, 1200, "#14c9c9");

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

sectionTitle("ew-auto-image：长图裁剪 + hover 局部放大");

autoImageCard(
  "默认裁剪",
  "默认 scale 16/9，hover 时横向跟随鼠标。",
  "自动裁剪 16:9 · 悬停手动查看局部",
  (host) => {
    new EWAutoImage(longImage, { alt: "长图" }, host);
  }
);

autoImageCard(
  "自定义比例",
  "scale: 4/3，裁剪区域更高。",
  "自动裁剪 4:3 · 悬停手动查看局部",
  (host) => {
    new EWAutoImage(longImage, { scale: 4 / 3, alt: "长图" }, host);
  }
);

autoImageCard(
  "纵向跟随",
  "direction: 'horizontal'，hover 时纵向跟随鼠标。",
  "自动裁剪 16:9 · 悬停手动纵向查看",
  (host) => {
    new EWAutoImage(longImage, { direction: "horizontal" }, host);
  }
);

autoImageCard(
  "同容器多张",
  "同一容器创建两个实例，各自独立渲染。",
  "自动裁剪 · 两张各自手动查看",
  (host) => {
    new EWAutoImage(longImage, { alt: "长图 1" }, host);
    new EWAutoImage(longImage2, { scale: 4 / 3, alt: "长图 2" }, host);
  }
);

autoImageCard(
  "update 换图",
  "点击按钮调用 update() 切换图片地址。",
  "自动裁剪 · update 后按新比例重裁",
  (host) => {
    let current = longImage;
    const instance = new EWAutoImage(current, {}, host);
    const button = document.createElement("button");
    button.textContent = "切换图片";
    button.addEventListener("click", () => {
      current = current === longImage ? longImage2 : longImage;
      instance.update(current, { scale: 16 / 9 });
    });
    host.after(button);
  }
);
