// ========== 字体大小 ==========
let currentFontSize = CONFIG.defaultFontSize;

function loadFontSize() {
    const saved = localStorage.getItem(CONFIG.fontSizeKey);
    if (saved) currentFontSize = parseInt(saved);
    applyFontSize();
}

function saveFontSize() {
    localStorage.setItem(CONFIG.fontSizeKey, currentFontSize.toString());
}

function applyFontSize() {
    document.documentElement.style.setProperty("--font-size", currentFontSize);
    const label = document.getElementById("fontLabel");
    if (label) label.textContent = currentFontSize;
}

function increaseFontSize() {
    if (currentFontSize < CONFIG.maxFontSize) {
        currentFontSize += CONFIG.fontSizeStep;
        applyFontSize();
        saveFontSize();
    }
}

function decreaseFontSize() {
    if (currentFontSize > CONFIG.minFontSize) {
        currentFontSize -= CONFIG.fontSizeStep;
        applyFontSize();
        saveFontSize();
    }
}

// ========== 导出菜单 ==========
function toggleExportMenu() {
    const menu = document.getElementById("exportMenu");
    const btn = document.getElementById("btnExport");
    const isOpen = menu.classList.contains("show");

    if (isOpen) {
        menu.classList.remove("show");
    } else {
        const rect = btn.getBoundingClientRect();
        menu.style.top = (rect.bottom + 4) + "px";
        menu.style.left = (rect.right - 160) + "px";
        menu.classList.add("show");
    }
}

function handleExport(format) {
    const conv = getActive();
    if (!conv || conv.messages.length === 0) return;

    if (format === "markdown") exportAsMarkdown(conv);
    else if (format === "json") exportAsJson(conv);

    document.getElementById("exportMenu").classList.remove("show");
}

// ========== 快捷模板管理 ==========
let templates = [];
let templatesPanelOpen = false;

function loadTemplates() {
    try {
        const saved = localStorage.getItem(CONFIG.templatesKey);
        if (saved) {
            templates = JSON.parse(saved);
        } else {
            templates = [...CONFIG.defaultTemplates];
            saveTemplates();
        }
    } catch {
        templates = [...CONFIG.defaultTemplates];
    }
}

function saveTemplates() {
    localStorage.setItem(CONFIG.templatesKey, JSON.stringify(templates));
}

function renderTemplates() {
    const list = document.getElementById("templatesList");

    if (templates.length === 0) {
        list.innerHTML = '<span style="color:var(--muted);font-size:0.8rem;">暂无模板，点击 + 添加</span>';
        return;
    }

    list.innerHTML = templates.map((t, i) => `
        <div class="template-chip" data-index="${i}">
            <span class="template-text">${escapeHtml(t)}</span>
            <button class="template-delete" data-index="${i}" title="删除">×</button>
        </div>
    `).join("");

    list.querySelectorAll(".template-chip").forEach(chip => {
        chip.addEventListener("click", (e) => {
            if (e.target.classList.contains("template-delete")) return;
            const input = document.getElementById("userInput");
            input.value = chip.querySelector(".template-text").textContent;
            input.focus();
            autoResize(input);
            toggleTemplatesPanel();
        });
    });

    list.querySelectorAll(".template-delete").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.index);
            templates.splice(idx, 1);
            saveTemplates();
            renderTemplates();
        });
    });
}

function toggleTemplatesPanel() {
    const panel = document.getElementById("templatesPanel");
    const btn = document.getElementById("btnTemplates");
    templatesPanelOpen = !templatesPanelOpen;

    if (templatesPanelOpen) {
        panel.classList.remove("hidden");
        btn.classList.add("active");
        renderTemplates();
    } else {
        panel.classList.add("hidden");
        btn.classList.remove("active");
    }
}

function showAddTemplateModal() {
    const modal = document.getElementById("templateModal");
    const input = document.getElementById("templateInput");
    modal.classList.remove("hidden");
    input.value = "";
    setTimeout(() => input.focus(), 50);
}

function hideAddTemplateModal() {
    document.getElementById("templateModal").classList.add("hidden");
}

function addTemplate() {
    const input = document.getElementById("templateInput");
    const text = input.value.trim();
    if (!text) return;

    if (!templates.includes(text)) {
        templates.push(text);
        saveTemplates();
    }

    hideAddTemplateModal();

    if (templatesPanelOpen) {
        renderTemplates();
    }
}

// ========== 事件绑定 ==========
function bindEvents() {
    const input = document.getElementById("userInput");

    // 发送
    document.getElementById("btnSend").addEventListener("click", send);

    // 停止
    document.getElementById("btnStop").addEventListener("click", stopGeneration);

    // 新建对话
    document.getElementById("btnNew").addEventListener("click", () => {
        if (isGenerating) return;
        createConversation();
        renderTabs();
        renderChat();
        input.focus();
    });

    // 输入框
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    });

    input.addEventListener("input", () => autoResize(input));

    // 字体大小
    document.getElementById("btnFontUp").addEventListener("click", increaseFontSize);
    document.getElementById("btnFontDown").addEventListener("click", decreaseFontSize);

    // 导出菜单
    document.getElementById("btnExport").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleExportMenu();
    });

    document.querySelectorAll(".export-item").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            handleExport(btn.dataset.format);
        });
    });

    document.addEventListener("click", () => {
        document.getElementById("exportMenu").classList.remove("show");
    });

    // 快捷模板
    document.getElementById("btnTemplates").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleTemplatesPanel();
    });

    document.getElementById("btnAddTemplate").addEventListener("click", (e) => {
        e.stopPropagation();
        showAddTemplateModal();
    });

    document.getElementById("btnCancelTemplate").addEventListener("click", hideAddTemplateModal);
    document.getElementById("btnConfirmTemplate").addEventListener("click", addTemplate);

    document.getElementById("templateInput").addEventListener("keydown", (e) => {
        if (e.key === "Enter") addTemplate();
        if (e.key === "Escape") hideAddTemplateModal();
    });

    document.getElementById("templateModal").addEventListener("click", (e) => {
        if (e.target === document.getElementById("templateModal")) {
            hideAddTemplateModal();
        }
    });

    document.addEventListener("click", (e) => {
        if (templatesPanelOpen &&
            !e.target.closest("#templatesPanel") &&
            !e.target.closest("#btnTemplates")) {
            toggleTemplatesPanel();
        }
    });

    // ========== 搜索事件 ==========
    document.addEventListener("keydown", (e) => {
        if (e.key === "/" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            if (searchState.isOpen) {
                closeSearch();
            } else {
                openSearch();
            }
            return;
        }

        if (searchState.isOpen) {
            if (e.key === "Escape") {
                e.preventDefault();
                closeSearch();
                return;
            }

            if (document.activeElement === document.getElementById("searchInput")) {
                if (e.key === "Enter" && e.shiftKey) {
                    e.preventDefault();
                    searchPrev();
                    return;
                }
                if (e.key === "Enter") {
                    e.preventDefault();
                    searchNext();
                    return;
                }
            }
        }
    });

    document.getElementById("searchInput").addEventListener("input", (e) => {
        searchState.query = e.target.value;
        highlightMatches(searchState.query);
    });

    document.getElementById("btnSearchPrev").addEventListener("click", searchPrev);
    document.getElementById("btnSearchNext").addEventListener("click", searchNext);
    document.getElementById("btnSearchClose").addEventListener("click", closeSearch);
}

// ========== 初始化 ==========
function init() {
    initMarkdown();
    loadFromStorage();
    loadFontSize();
    loadTemplates();

    if (conversations.length === 0) {
        createConversation();
    }

    renderTabs();
    renderChat();
    bindEvents();
}

init();
