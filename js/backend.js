// ========== 后端检测模块 ==========

/**
 * 获取检测 URL
 */
function getDetectionUrl(backend) {
    if (backend.type === "ollama") return backend.baseUrl + "/api/tags";
    return backend.baseUrl + "/v1/models";
}

/**
 * 获取聊天 API URL
 */
function getChatUrl(backend) {
    if (backend.type === "ollama") return backend.baseUrl + "/api/chat";
    return backend.baseUrl + "/v1/chat/completions";
}

/**
 * 解析模型列表
 */
function parseModelList(data, type) {
    if (type === "ollama") {
        if (!data || !Array.isArray(data.models)) return [];
        return data.models.map(function(m) { return m.name; }).filter(Boolean);
    }
    if (!data || !Array.isArray(data.data)) return [];
    return data.data.map(function(m) { return m.id; }).filter(Boolean);
}

/**
 * 检测单个后端
 * @returns {Promise<{success, baseUrl?, type?, models?, error?}>}
 */
async function detectBackend(baseUrl, type, timeout) {
    if (!timeout) timeout = CONFIG.detectTimeout;
    var controller = new AbortController();
    var timer = setTimeout(function() { controller.abort(); }, timeout);

    try {
        var url = getDetectionUrl({ baseUrl: baseUrl, type: type });
        var response = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);

        if (!response.ok) {
            return { success: false, error: "HTTP " + response.status };
        }

        var data = await response.json();
        var models = parseModelList(data, type);

        if (models.length === 0) {
            return { success: false, error: "No models found" };
        }

        return { success: true, baseUrl: baseUrl, type: type, models: models };
    } catch (e) {
        clearTimeout(timer);
        if (e.name === "AbortError") {
            return { success: false, error: "Timeout" };
        }
        return { success: false, error: e.message };
    }
}

/**
 * 保存后端配置
 */
function saveBackendConfig(config) {
    localStorage.setItem(CONFIG.backendKey, JSON.stringify(config));
}

/**
 * 读取后端配置
 */
function loadBackendConfig() {
    try {
        var raw = localStorage.getItem(CONFIG.backendKey);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

/**
 * 自动检测
 * 1. 先尝试 localStorage 保存的地址
 * 2. 失败则并行扫描默认地址
 * @returns {Promise<Object|null>}
 */
async function autoDetect() {
    // 第一步：尝试上次保存的地址
    const saved = loadBackendConfig();
    if (saved && saved.baseUrl && saved.type) {
        const result = await detectBackend(saved.baseUrl, saved.type);
        if (result.success) {
            const model = (saved.model && result.models.indexOf(saved.model) !== -1)
                ? saved.model
                : result.models[0];
            return {
                name: saved.name || "Custom",
                baseUrl: result.baseUrl,
                type: result.type,
                models: result.models,
                model: model,
                apiKey: saved.apiKey || ""
            };
        }
    }

    // 第二步：并行扫描所有默认地址
    const promises = CONFIG.defaultBackends.map(backend => {
        return detectBackend(backend.baseUrl, backend.type).then(result => {
            result.name = backend.name;
            return result;
        });
    });

    const results = await Promise.allSettled(promises);

    for (let i = 0; i < results.length; i++) {
        const r = results[i];
        if (r.status === "fulfilled" && r.value.success) {
            const found = r.value;
            // 优先用 config.js 里的默认模型（如果存在）
            const model = (CONFIG.defaultModel && found.models.indexOf(CONFIG.defaultModel) !== -1)
                ? CONFIG.defaultModel
                : found.models[0];
            const config = {
                name: found.name,
                baseUrl: found.baseUrl,
                type: found.type,
                models: found.models,
                model: model,
                apiKey: ""
            };
            saveBackendConfig(config);
            return config;
        }
    }

    return null;
}
