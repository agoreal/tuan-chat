// ========== 搜索状态 ==========
let searchState = {
    query: "",
    matches: [],
    currentIndex: -1,
    isOpen: false
};

// ========== 目录状态 ==========
let treeState = {
    entries: [],
    hideTimer: null
};

// ========== 渲染聊天 ==========
function renderChat() {
    const area = document.getElementById("chatArea");
    const scrollBtn = document.getElementById("btnScrollBottom");
    const conv = getActive();

    // 删除旧内容（保留按钮和搜索栏）
    area.querySelectorAll(".chat-box, .empty-state, .toc").forEach(el => el.remove());

    if (!conv || conv.messages.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = `
            <h2>本地大模型</h2>
            <p>完全本地运行，数据不出本机</p>
            <span class="model-badge">模型: ${CONFIG.model}</span>
        `;
        area.insertBefore(empty, scrollBtn);
        return;
    }

    // 创建 chat-box
    const chatBox = document.createElement("div");
    chatBox.className = "chat-box";
    chatBox.id = "chatBox";
    chatBox.innerHTML = conv.messages.map((m, i) => {
        if (m.role === "user") {
            return `<div class="message user" data-msg-index="${i}">${escapeHtml(m.content)}</div>`;
        } else {
            return `<div class="message assistant" data-msg-index="${i}">${renderMarkdown(m.content)}</div>`;
        }
    }).join("");

    area.insertBefore(chatBox, scrollBtn);
    scrollToBottom();

    // 构建目录
    buildTree();

    // 搜索高亮恢复
    if (searchState.isOpen && searchState.query) {
        highlightMatches(searchState.query);
    }
}

function streamRender(assistantDiv, content) {
    assistantDiv.innerHTML = renderMarkdown(content);
}

function showLoading(div) {
    div.innerHTML = `
        <div class="loading">
            <div class="loading-dot"></div>
            <div class="loading-dot"></div>
            <div class="loading-dot"></div>
        </div>
    `;
}

function buildTree() {
    const area = document.getElementById("chatArea");
    const chatBox = document.getElementById("chatBox");
    if (!chatBox) return;

    const conv = getActive();
    if (!conv) return;

    treeState.entries = [];
    conv.messages.forEach((m, i) => {
        if (m.role === "user") {
            treeState.entries.push({ msgIndex: i });
        }
    });

    if (treeState.entries.length === 0) return;

    const toc = document.createElement("div");
    toc.className = "toc";
    toc.id = "toc";

    const panel = document.createElement("div");
    panel.className = "toc-panel";

    const body = document.createElement("div");
    body.className = "toc-body";

    treeState.entries.forEach((entry, i) => {
        const content = conv.messages[entry.msgIndex].content;

        const item = document.createElement("div");
        item.className = "toc-item";
        item.dataset.msgIndex = entry.msgIndex;

        const text = document.createElement("span");
        text.className = "toc-text";
        text.textContent = content.length > 30 ? content.slice(0, 30) + "..." : content;

        const dot = document.createElement("span");
        dot.className = "toc-dot";

        item.appendChild(text);
        item.appendChild(dot);
        body.appendChild(item);

        entry.dotEl = dot;

        item.addEventListener("click", (e) => {
            e.stopPropagation();
            scrollToMessage(entry.msgIndex);
            setActiveDot(i);
        });
    });

    panel.appendChild(body);
    toc.appendChild(panel);
    area.appendChild(toc);

    toc.addEventListener("mouseenter", () => {
        clearTimeout(treeState.hideTimer);
        toc.classList.add("expanded");
    });

    toc.addEventListener("mouseleave", () => {
        treeState.hideTimer = setTimeout(() => {
            toc.classList.remove("expanded");
        }, 300);
    });
}

function setActiveDot(index) {
    treeState.entries.forEach(e => e.dotEl.classList.remove("active"));
    if (index >= 0 && index < treeState.entries.length) {
        treeState.entries[index].dotEl.classList.add("active");
    }
}



function scrollToMessage(index) {
    const chatBox = document.getElementById("chatBox");
    if (!chatBox) return;

    const target = chatBox.querySelector(`[data-msg-index="${index}"]`);
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "center" });

    target.classList.remove("flash");
    void target.offsetWidth;
    target.classList.add("flash");

    target.addEventListener("animationend", () => {
        target.classList.remove("flash");
    }, { once: true });
}

// ========== 搜索功能 ==========
function openSearch() {
    const bar = document.getElementById("searchBar");
    const input = document.getElementById("searchInput");
    bar.classList.remove("hidden");
    searchState.isOpen = true;
    setTimeout(() => input.focus(), 50);
    if (searchState.query) {
        highlightMatches(searchState.query);
    }
}

function closeSearch() {
    const bar = document.getElementById("searchBar");
    const input = document.getElementById("searchInput");
    bar.classList.add("hidden");
    searchState.isOpen = false;
    searchState.query = "";
    searchState.matches = [];
    searchState.currentIndex = -1;
    input.value = "";
    clearHighlights();
    document.getElementById("searchCount").textContent = "0/0";
}

function highlightMatches(query) {
    clearHighlights();
    searchState.matches = [];
    searchState.currentIndex = -1;

    if (!query) {
        document.getElementById("searchCount").textContent = "0/0";
        return;
    }

    const chatBox = document.getElementById("chatBox");
    if (!chatBox) return;

    const messages = chatBox.querySelectorAll(".message");
    const lowerQuery = query.toLowerCase();

    messages.forEach((msg) => {
        const walker = document.createTreeWalker(msg, NodeFilter.SHOW_TEXT, null, false);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);

        textNodes.forEach(node => {
            const text = node.textContent;
            const lowerText = text.toLowerCase();
            let lastIndex = 0;
            let matchIndex;
            const fragments = [];

            while ((matchIndex = lowerText.indexOf(lowerQuery, lastIndex)) !== -1) {
                fragments.push({
                    before: text.slice(lastIndex, matchIndex),
                    match: text.slice(matchIndex, matchIndex + query.length),
                    start: matchIndex
                });
                lastIndex = matchIndex + query.length;
            }

            if (fragments.length > 0) {
                const parent = node.parentNode;
                const frag = document.createDocumentFragment();

                fragments.forEach(f => {
                    if (f.before) frag.appendChild(document.createTextNode(f.before));

                    const mark = document.createElement("mark");
                    mark.className = "search-highlight";
                    mark.textContent = f.match;
                    frag.appendChild(mark);

                    searchState.matches.push(mark);
                });

                const remaining = text.slice(lastIndex);
                if (remaining) frag.appendChild(document.createTextNode(remaining));

                parent.replaceChild(frag, node);
            }
        });
    });

    const count = searchState.matches.length;
    document.getElementById("searchCount").textContent = count > 0 ? `0/${count}` : "无结果";

    if (count > 0) {
        searchState.currentIndex = 0;
        activateMatch(0);
    }
}

function clearHighlights() {
    const chatBox = document.getElementById("chatBox");
    if (!chatBox) return;

    chatBox.querySelectorAll("mark.search-highlight, mark.search-highlight-active").forEach(mark => {
        const parent = mark.parentNode;
        parent.replaceChild(document.createTextNode(mark.textContent), mark);
        parent.normalize();
    });
}

function activateMatch(index) {
    searchState.matches.forEach(m => {
        m.className = "search-highlight";
    });

    if (index < 0 || index >= searchState.matches.length) return;

    const mark = searchState.matches[index];
    mark.className = "search-highlight-active";

    mark.scrollIntoView({ behavior: "smooth", block: "center" });

    document.getElementById("searchCount").textContent =
        `${index + 1}/${searchState.matches.length}`;
}

function searchNext() {
    if (searchState.matches.length === 0) return;
    searchState.currentIndex = (searchState.currentIndex + 1) % searchState.matches.length;
    activateMatch(searchState.currentIndex);
}

function searchPrev() {
    if (searchState.matches.length === 0) return;
    searchState.currentIndex = (searchState.currentIndex - 1 + searchState.matches.length) % searchState.matches.length;
    activateMatch(searchState.currentIndex);
}
