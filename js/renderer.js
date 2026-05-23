if (typeof streamingState === "undefined") window.streamingState = null;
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

    // 无后端时显示引导页
    if (!currentBackend) {
        area.querySelectorAll(".chat-box, .empty-state, .toc").forEach(function (el) { el.remove(); });
        showOnboarding();
        return;
    }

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
    // 如果当前对话正在生成，附加流式内容
    if (streamingState && streamingState.convId === conv.id) {
        const assistantDiv = document.createElement("div");
        assistantDiv.className = "message assistant";
        assistantDiv.dataset.msgIndex = conv.messages.length;
        assistantDiv.innerHTML = renderMarkdown(streamingState.content || "");
        chatBox.appendChild(assistantDiv);
        streamingState.element = assistantDiv;
    }

    area.insertBefore(chatBox, scrollBtn);
    // 滚动监听
    chatBox.addEventListener("scroll", () => {
        if (scrollBtn) {
            scrollBtn.classList.toggle("hidden", isAtBottom(chatBox));
        }
    })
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
// ========== 引导页 ==========
function showOnboarding() {
    var area = document.getElementById("chatArea");
    var scrollBtn = document.getElementById("btnScrollBottom");

    area.querySelectorAll(".chat-box, .empty-state, .toc").forEach(function (el) { el.remove(); });

    var os = detectOS();

    var windowsSteps = '<div class="onboarding-step">' +
        '<span class="step-num">1</span>' +
        '<div class="step-content">' +
        '<div class="step-title">打开"系统环境变量"设置</div>' +
        '<div class="step-detail">按 Win+R，输入 <span class="step-cmd">systempropertiesadvanced</span>，回车<br>点击"环境变量"按钮</div>' +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">2</span>' +
        '<div class="step-content">' +
        '<div class="step-title">新建系统变量</div>' +
        '<div class="step-detail">变量名：<span class="step-cmd">OLLAMA_ORIGINS</span><br>变量值：<span class="step-cmd">*</span></div>' +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">3</span>' +
        '<div class="step-content">' +
        '<div class="step-title">重启 Ollama</div>' +
        '<div class="step-detail">关闭 Ollama 托盘图标，重新启动</div>' +
        '</div></div>';

    var macSteps = '<div class="onboarding-step">' +
        '<span class="step-num">1</span>' +
        '<div class="step-content">' +
        '<div class="step-title">设置环境变量</div>' +
        '<div class="step-detail">打开终端，执行：<br><span class="step-cmd">launchctl setenv OLLAMA_ORIGINS "*"</span></div>' +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">2</span>' +
        '<div class="step-content">' +
        '<div class="step-title">重启 Ollama</div>' +
        '<div class="step-detail">退出 Ollama 应用，重新打开</div>' +
        '</div></div>';

    var linuxSteps = '<div class="onboarding-step">' +
        '<span class="step-num">1</span>' +
        '<div class="step-content">' +
        '<div class="step-title">编辑 Ollama 服务文件</div>' +
        '<div class="step-detail">执行：<span class="step-cmd">sudo systemctl edit ollama.service</span></div>' +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">2</span>' +
        '<div class="step-content">' +
        '<div class="step-title">添加环境变量</div>' +
        '<div class="step-detail">在 [Service] 下添加：<br><span class="step-cmd">Environment="OLLAMA_ORIGINS=*"</span></div>' +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">3</span>' +
        '<div class="step-content">' +
        '<div class="step-title">重启服务</div>' +
        '<div class="step-detail"><span class="step-cmd">sudo systemctl daemon-reload</span><br><span class="step-cmd">sudo systemctl restart ollama</span></div>' +
        '</div></div>';

    var corsSteps = os === "windows" ? windowsSteps : (os === "macos" ? macSteps : linuxSteps);

    var html = '<div class="onboarding">' +
        '<div class="onboarding-card">' +
        '<div class="onboarding-title">欢迎使用 TuanChat</div>' +
        '<div class="onboarding-subtitle">未检测到后端服务，请按以下步骤操作</div>' +
        '<div class="onboarding-steps">' +
        '<div class="onboarding-step">' +
        '<span class="step-num">1</span>' +
        '<div class="step-content">' +
        '<div class="step-title">下载安装 Ollama</div>' +
        '<div class="step-detail">前往 <a class="step-link" href="https://ollama.com" target="_blank">ollama.com</a> 下载安装</div>' +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">2</span>' +
        '<div class="step-content">' +
        '<div class="step-title">设置 CORS（允许浏览器访问）</div>' +
        corsSteps +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">3</span>' +
        '<div class="step-content">' +
        '<div class="step-title">启动 Ollama</div>' +
        '<div class="step-detail">打开终端，执行：<br><span class="step-cmd">ollama serve</span></div>' +
        '</div></div>' +
        '<div class="onboarding-step">' +
        '<span class="step-num">4</span>' +
        '<div class="step-content">' +
        '<div class="step-title">下载模型</div>' +
        '<div class="step-detail">执行：<span class="step-cmd">ollama pull qwen2.5:7b</span></div>' +
        '</div></div>' +
        '</div>' +
        '<div class="onboarding-actions">' +
        '<button class="onboarding-btn secondary" id="btnOnboardingSettings">打开设置</button>' +
        '<button class="onboarding-btn primary" id="btnOnboardingRetry">重新检测</button>' +
        '</div>' +
        '</div></div>';

    var onboarding = document.createElement("div");
    onboarding.innerHTML = html;
    area.insertBefore(onboarding.firstElementChild, scrollBtn);

    document.getElementById("btnOnboardingRetry").addEventListener("click", async function () {
        showToast("正在检测后端...", "info");
        var backend = await autoDetect();
        if (backend) {
            currentBackend = backend;
            CONFIG.model = backend.model;
            CONFIG.apiUrl = getChatUrl(backend);
            showToast("连接成功: " + backend.name, "success");
            renderChat();
        } else {
            showToast("未检测到后端服务", "error");
        }
    });

    document.getElementById("btnOnboardingSettings").addEventListener("click", function () {
        openSettings();
    });
}

function detectOS() {
    var ua = navigator.userAgent;
    if (ua.indexOf("Win") !== -1) return "windows";
    if (ua.indexOf("Mac") !== -1) return "macos";
    if (ua.indexOf("Linux") !== -1) return "linux";
    return "unknown";
}
