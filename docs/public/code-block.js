/* 代码块增强：给文档代码块和示例源码挂「复制」按钮。
 * 文档代码块的按钮悬浮在卡片右上角；示例源码复用示例自带的工具条，避免多出一条重复的栏。
 * SPA 切换页面后新块也能补上。
 */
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

  const createCopyButton = (pre) => {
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
    return btn;
  };

  const decorateDocCode = (box) => {
    if (box.querySelector(".ew-code-copy")) return;
    const pre = box.querySelector("pre");
    if (pre) box.appendChild(createCopyButton(pre));
  };

  const decorateDemoCode = (pre) => {
    const demo = pre.closest(".ew-doc-demo");
    const toolbar = demo && demo.querySelector(".ew-doc-demo__toolbar");
    if (!toolbar || toolbar.querySelector(".ew-code-copy")) return;
    toolbar.appendChild(createCopyButton(pre));
  };

  /** 示例收起后源码节点会被移除，此时一并收掉工具栏上的复制按钮 */
  const cleanDemoToolbar = () => {
    document.querySelectorAll(".ew-doc-demo__toolbar .ew-code-copy").forEach((btn) => {
      const demo = btn.closest(".ew-doc-demo");
      if (!demo || !demo.querySelector(".ew-doc-demo__code")) btn.remove();
    });
  };

  const decorate = () => {
    document.querySelectorAll(".ew-doc-code").forEach(decorateDocCode);
    document.querySelectorAll(".ew-doc-demo__code").forEach(decorateDemoCode);
    cleanDemoToolbar();
  };

  decorate();
  const start = () =>
    new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();