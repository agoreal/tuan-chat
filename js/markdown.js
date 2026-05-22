function initMarkdown() {
    const renderer = new marked.Renderer();

    renderer.code = function (code, language) {
        let codeText, lang;

        if (typeof code === "object") {
            codeText = code.text || "";
            lang = code.lang || "text";
        } else {
            codeText = code;
            lang = language || "text";
        }

        // 高亮
        let codeHtml;
        try {
            if (typeof hljs !== "undefined" && hljs.getLanguage(lang)) {
                codeHtml = hljs.highlight(codeText, { language: lang }).value;
            } else if (typeof hljs !== "undefined") {
                codeHtml = hljs.highlightAuto(codeText).value;
            } else {
                codeHtml = escapeHtml(codeText);
            }
        } catch (e) {
            codeHtml = escapeHtml(codeText);
        }

        // 行号
        const lines = codeText.split("\n");
        const lineCount = lines.length;
        const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1).join("\n");

        // 是否需要折叠
        const collapsible = lineCount > CONFIG.codeCollapseThreshold;
        const collapsedClass = collapsible ? " collapsed" : "";
        const foldBtn = collapsible
            ? `<button class="fold-btn" onclick="toggleFold(this)">展开</button>`
            : "";

        return `<pre><div class="code-header"><span>${escapeHtml(lang)}</span><div class="code-actions">${foldBtn}<button class="copy-btn" onclick="copyCode(this)">复制</button></div></div><div class="code-body${collapsedClass}"><div class="line-numbers">${lineNumbers}</div><pre><code class="hljs language-${escapeHtml(lang)}">${codeHtml}</code></pre></div></pre>`;
    };

    marked.setOptions({
        breaks: true,
        gfm: true,
        renderer: renderer
    });
}

function copyCode(btn) {
    const codeBody = btn.closest("pre").querySelector(".code-body code");
    const text = codeBody.textContent;
    navigator.clipboard.writeText(text).then(() => {
        btn.textContent = "已复制";
        btn.style.color = "#50fa7b";
        setTimeout(() => {
            btn.textContent = "复制";
            btn.style.color = "";
        }, 1500);
    });
}

function toggleFold(btn) {
    const codeBody = btn.closest("pre").querySelector(".code-body");
    const isCollapsed = codeBody.classList.contains("collapsed");

    if (isCollapsed) {
        codeBody.classList.remove("collapsed");
        btn.textContent = "折叠";
    } else {
        codeBody.classList.add("collapsed");
        btn.textContent = "展开";
    }
}

function renderMarkdown(text) {
    return marked.parse(text || "");
}
