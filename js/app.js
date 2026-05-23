// ========== 全局后端状态 ==========
var currentBackend = null;

// ========== 字体大小 ==========
var currentFontSize = CONFIG.defaultFontSize;

function loadFontSize() {
    var saved = localStorage.getItem(CONFIG.fontSizeKey);
    if (saved) currentFontSize = parseInt(saved);
    applyFontSize();
}

function saveFontSize() {
    localStorage.setItem(CONFIG.fontSizeKey, currentFontSize.toString());
}

function applyFontSize() {
    document.documentElement.style.setProperty("--font-size", currentFontSize);
    var label = document.getElementById("fontLabel");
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

// ========== Toast 通知 ==========
function showToast(message, type) {
    if (!type) type = "info";
    var container = document.getElementById("toastContainer");
    var toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(function () {
        toast.classList.add("show");
    });

    setTimeout(function () {
        toast.classList.remove("show");
        setTimeout(function () {
            toast.remove();
        }, 300);
    }, 3000);
}

// ========== 设置面板 ==========
var settingsTempBackend = null;

function openSettings() {
    var modal = document.getElementById("settingsModal");
    modal.classList.remove("hidden");

    // 填充当前配置
    if (currentBackend) {
        document.getElementById("settingsType").value = currentBackend.type || "ollama";
        document.getElementById("settingsApiUrl").value = currentBackend.baseUrl || "";
        document.getElementById("settingsApiKey").value = currentBackend.apiKey || "";
        updateSettingsStatus(true, currentBackend.name);
        populateSettingsModels(currentBackend.models, currentBackend.model);
    } else {
        document.getElementById("settingsType").value = "ollama";
        document.getElementById("settingsApiUrl").value = "http://127.0.0.1:11434";
        document.getElementById("settingsApiKey").value = "";
        updateSettingsStatus(false, "未连接");
        populateSettingsModels([]);
    }

    settingsTempBackend = null;
}

function closeSettings() {
    document.getElementById("settingsModal").classList.add("hidden");
    settingsTempBackend = null;
}

function updateSettingsStatus(connected, text) {
    var dot = document.getElementById("statusDot");
    var statusText = document.getElementById("statusText");

    dot.className = "status-dot";
    if (connected === true) dot.classList.add("connected");
    else if (connected === false) dot.classList.add("disconnected");
    else dot.classList.add("checking");

    statusText.textContent = text || (connected ? "已连接" : "未连接");
}

function populateSettingsModels(models, selected) {
    var select = document.getElementById("settingsModel");
    select.innerHTML = "";

    if (!models || models.length === 0) {
        select.innerHTML = '<option value="">请先检测后端</option>';
        return;
    }

    models.forEach(function (name) {
        var opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        if (name === selected) opt.selected = true;
        select.appendChild(opt);
    });
}

async function detectFromSettings() {
    var baseUrl = document.getElementById("settingsApiUrl").value.trim();
    var type = document.getElementById("settingsType").value;

    if (!baseUrl) {
        showToast("请输入 API 地址", "error");
        return;
    }

    // 去掉末尾斜杠
    baseUrl = baseUrl.replace(/\/+$/, "");

    updateSettingsStatus(null, "检测中...");

    var result = await detectBackend(baseUrl, type);

    if (result.success) {
        updateSettingsStatus(true, "已连接");
        populateSettingsModels(result.models, result.models[0]);
        settingsTempBackend = {
            baseUrl: result.baseUrl,
            type: result.type,
            models: result.models
        };
        showToast("后端连接成功", "success");
    } else {
        updateSettingsStatus(false, "连接失败: " + result.error);
        populateSettingsModels([]);
        settingsTempBackend = null;
        showToast("连接失败: " + result.error, "error");
    }
}

function saveSettings() {
    var baseUrl = document.getElementById("settingsApiUrl").value.trim();
    var type = document.getElementById("settingsType").value;
    var model = document.getElementById("settingsModel").value;
    var apiKey = document.getElementById("settingsApiKey").value.trim();

    if (!baseUrl) {
        showToast("请输入 API 地址", "error");
        return;
    }

    if (!model) {
        showToast("请选择模型", "error");
        return;
    }

    baseUrl = baseUrl.replace(/\/+$/, "");

    var models = settingsTempBackend
        ? settingsTempBackend.models
        : (currentBackend ? currentBackend.models : [model]);

    var config = {
        name: type === "ollama" ? "Ollama" : "Custom",
        baseUrl: baseUrl,
        type: type,
        models: models,
        model: model,
        apiKey: apiKey
    };

    saveBackendConfig(config);
    currentBackend = config;
    CONFIG.model = model;
    CONFIG.apiUrl = getChatUrl(config);

    closeSettings();
    showToast("设置已保存", "success");
}

// ========== 导出菜单 ==========
function toggleExportMenu() {
    var menu = document.getElementById("exportMenu");
    var btn = document.getElementById("btnExport");
    var isOpen = menu.classList.contains("show");

    if (isOpen) {
        menu.classList.remove("show");
    } else {
        var rect = btn.getBoundingClientRect();
        menu.style.top = (rect.bottom + 4) + "px";
        menu.style.left = (rect.right - 160) + "px";
        menu.classList.add("show");
    }
}

function handleExport(format) {
    var conv = getActive();
    if (!conv || conv.messages.length === 0) return;

    if (format === "markdown") exportAsMarkdown(conv);
    else if (format === "json") exportAsJson(conv);

    document.getElementById("exportMenu").classList.remove("show");
}

// ========== 快捷模板管理 ==========
var templates = [];
var templatesPanelOpen = false;

function loadTemplates() {
    try {
        var saved = localStorage.getItem(CONFIG.templatesKey);
        if (saved) {
            templates = JSON.parse(saved);
        } else {
            templates = CONFIG.defaultTemplates.slice();
            saveTemplates();
        }
    } catch (e) {
        templates = CONFIG.defaultTemplates.slice();
    }
}

function saveTemplates() {
    localStorage.setItem(CONFIG.templatesKey, JSON.stringify(templates));
}

function renderTemplates() {
    var list = document.getElementById("templatesList");

    if (templates.length === 0) {
        list.innerHTML = '<span style="color:var(--muted);font-size:0.8rem;">暂无模板，点击 + 添加</span>';
        return;
    }

    list.innerHTML = templates.map(function (t, i) {
        return '<div class="template-chip" data-index="' + i + '">' +
            '<span class="template-text">' + escapeHtml(t) + '</span>' +
            '<button class="template-delete" data-index="' + i + '" title="删除">×</button>' +
            '</div>';
    }).join("");

    list.querySelectorAll(".template-chip").forEach(function (chip) {
        chip.addEventListener("click", function (e) {
            if (e.target.classList.contains("template-delete")) return;
            var input = document.getElementById("userInput");
            input.value = chip.querySelector(".template-text").textContent;
            input.focus();
            autoResize(input);
            toggleTemplatesPanel();
        });
    });

    list.querySelectorAll(".template-delete").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
            e.stopPropagation();
            var idx = parseInt(btn.dataset.index);
            templates.splice(idx, 1);
            saveTemplates();
            renderTemplates();
        });
    });
}

function toggleTemplatesPanel() {
    var panel = document.getElementById("templatesPanel");
    var btn = document.getElementById("btnTemplates");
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
    var modal = document.getElementById("templateModal");
    var input = document.getElementById("templateInput");
    modal.classList.remove("hidden");
    input.value = "";
    setTimeout(function () { input.focus(); }, 50);
}

function hideAddTemplateModal() {
    document.getElementById("templateModal").classList.add("hidden");
}

function addTemplate() {
    var input = document.getElementById("templateInput");
    var text = input.value.trim();
    if (!text) return;

    if (templates.indexOf(text) === -1) {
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
    var input = document.getElementById("userInput");

    document.getElementById("btnSend").addEventListener("click", send);
    document.getElementById("btnStop").addEventListener("click", stopGeneration);

    document.getElementById("btnNew").addEventListener("click", function () {
        if (isGenerating) return;
        createConversation();
        renderTabs();
        renderChat();
        input.focus();
    });

    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    });

    input.addEventListener("input", function () { autoResize(input); });

    document.getElementById("btnFontUp").addEventListener("click", increaseFontSize);
    document.getElementById("btnFontDown").addEventListener("click", decreaseFontSize);

    // 设置
    document.getElementById("btnSettings").addEventListener("click", openSettings);
    document.getElementById("btnSettingsClose").addEventListener("click", closeSettings);
    document.getElementById("btnSettingsDetect").addEventListener("click", detectFromSettings);
    document.getElementById("btnSettingsSave").addEventListener("click", saveSettings);

    document.getElementById("settingsModal").addEventListener("click", function (e) {
        if (e.target === document.getElementById("settingsModal")) closeSettings();
    });

    // 导出
    document.getElementById("btnExport").addEventListener("click", function (e) {
        e.stopPropagation();
        toggleExportMenu();
    });

    document.querySelectorAll(".export-item").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
            e.stopPropagation();
            handleExport(btn.dataset.format);
        });
    });

    document.addEventListener("click", function () {
        document.getElementById("exportMenu").classList.remove("show");
    });

    // 快捷模板
    document.getElementById("btnTemplates").addEventListener("click", function (e) {
        e.stopPropagation();
        toggleTemplatesPanel();
    });

    document.getElementById("btnAddTemplate").addEventListener("click", function (e) {
        e.stopPropagation();
        showAddTemplateModal();
    });

    document.getElementById("btnCancelTemplate").addEventListener("click", hideAddTemplateModal);
    document.getElementById("btnConfirmTemplate").addEventListener("click", addTemplate);

    document.getElementById("templateInput").addEventListener("keydown", function (e) {
        if (e.key === "Enter") addTemplate();
        if (e.key === "Escape") hideAddTemplateModal();
    });

    document.getElementById("templateModal").addEventListener("click", function (e) {
        if (e.target === document.getElementById("templateModal")) hideAddTemplateModal();
    });

    document.addEventListener("click", function (e) {
        if (templatesPanelOpen &&
            !e.target.closest("#templatesPanel") &&
            !e.target.closest("#btnTemplates")) {
            toggleTemplatesPanel();
        }
    });

    // 搜索
    document.addEventListener("keydown", function (e) {
        if (e.key === "/" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            if (searchState.isOpen) closeSearch();
            else openSearch();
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

    document.getElementById("searchInput").addEventListener("input", function (e) {
        searchState.query = e.target.value;
        highlightMatches(searchState.query);
    });

    document.getElementById("btnSearchPrev").addEventListener("click", searchPrev);
    document.getElementById("btnSearchNext").addEventListener("click", searchNext);
    document.getElementById("btnSearchClose").addEventListener("click", closeSearch);
    document.getElementById("btnScrollBottom").addEventListener("click", () => {
        const chatBox = document.getElementById("chatBox");
        if (chatBox) chatBox.scrollTo({ top: chatBox.scrollHeight, behavior: "smooth" });
    });
}

// ========== 初始化 ==========
async function init() {
    initMarkdown();
    loadFromStorage();
    loadFontSize();
    loadTemplates();

    if (conversations.length === 0) {
        createConversation();
    }

    // 后端检测
    var backend = await autoDetect();
    if (backend) {
        currentBackend = backend;
        CONFIG.model = backend.model;
        CONFIG.apiUrl = getChatUrl(backend);
    }

    renderTabs();
    renderChat();
    bindEvents();
}

init();
