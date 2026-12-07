/* 代码块增强：
 * 1. 文档代码块（.ew-doc-code）挂悬浮复制按钮；
 * 2. 示例源码（.ew-doc-demo__code）做轻量 TSX 高亮，复制按钮并入示例自带工具条。
 * SPA 切换页面后新块也能补上。
 */
(() => {
  const isZh = () => (document.documentElement.lang || "en").startsWith("zh");
  const label = () => (isZh() ? "复制" : "Copy");

  const escapeHtml = (text) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const KEYWORDS = new Set([
    "import",
    "from",
    "export",
    "default",
    "const",
    "let",
    "var",
    "function",
    "return",
    "if",
    "else",
    "for",
    "while",
    "new",
    "class",
    "extends",
    "implements",
    "interface",
    "type",
    "enum",
    "await",
    "async",
    "try",
    "catch",
    "finally",
    "throw",
    "typeof",
    "instanceof",
    "in",
    "of",
    "this",
    "super",
    "null",
    "undefined",
    "true",
    "false",
    "void",
    "as",
    "declare",
    "readonly",
    "public",
    "private",
    "protected",
  ]);

  /** 注释 / 字符串 / 标识符 / 数字，够用于示例源码的 TSX 片段 */
  const TOKEN =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b([A-Za-z_$][\w$]*)\b|(\d+(?:\.\d+)?)/g;

  const highlight = (code) => {
    let out = "";
    let last = 0;
    let match;
    TOKEN.lastIndex = 0;
    while ((match = TOKEN.exec(code))) {
      out += escapeHtml(code.slice(last, match.index));
      const [raw, comment, str, word, num] = match;
      if (comment) out += `<span class="hl-com">${escapeHtml(raw)}</span>`;
      else if (str) out += `<span class="hl-str">${escapeHtml(raw)}</span>`;
      else if (word && KEYWORDS.has(word)) out += `<span class="hl-kw">${escapeHtml(raw)}</span>`;
      else if (num) out += `<span class="hl-num">${escapeHtml(raw)}</span>`;
      else out += escapeHtml(raw);
      last = match.index + raw.length;
    }
    out += escapeHtml(code.slice(last));
    return out;
  };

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
    // 高亮只做一次，节点被重新创建时才会再次执行
    if (!pre.dataset.highlighted) {
      pre.innerHTML = highlight(pre.textContent);
      pre.dataset.highlighted = "1";
    }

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