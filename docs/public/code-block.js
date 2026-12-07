/* 给每个代码块加复制按钮；SPA 切换页面后新块也能补上 */
(() => {
  const isZh = () => (document.documentElement.lang || "en").startsWith("zh");
  const label = () => (isZh() ? "复制" : "Copy");

  const copyText = (text, done) => {
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    };
    const task = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject();
    task.then(done, () => {
      fallback();
      done();
    });
  };

  const decorate = () => {
    document.querySelectorAll(".ew-doc-code, .ew-doc-demo__source").forEach((box) => {
      if (box.querySelector(".ew-code-copy")) return;
      const pre = box.querySelector("pre");
      if (!pre) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ew-code-copy";
      btn.textContent = label();
      btn.addEventListener("click", () => {
        const done = isZh() ? "已复制" : "Copied";
        copyText(pre.innerText.replace(/\n$/, ""), () => {
          btn.textContent = done;
          setTimeout(() => (btn.textContent = label()), 1600);
        });
      });
      box.appendChild(btn);
    });
  };

  decorate();
  const start = () =>
    new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();