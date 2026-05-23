// ========== 后端检测测试 ==========
async function runDetectionTests() {
    var originalFetch = window.fetch;

    // === URL 生成 ===
    await test("getDetectionUrl: Ollama", function() {
        var url = getDetectionUrl({ baseUrl: "http://127.0.0.1:11434", type: "ollama" });
        TestRunner.assertEqual(url, "http://127.0.0.1:11434/api/tags");
    });

    await test("getDetectionUrl: OpenAI", function() {
        var url = getDetectionUrl({ baseUrl: "http://127.0.0.1:1234", type: "openai" });
        TestRunner.assertEqual(url, "http://127.0.0.1:1234/v1/models");
    });

    await test("getChatUrl: Ollama", function() {
        var url = getChatUrl({ baseUrl: "http://127.0.0.1:11434", type: "ollama" });
        TestRunner.assertEqual(url, "http://127.0.0.1:11434/api/chat");
    });

    await test("getChatUrl: OpenAI", function() {
        var url = getChatUrl({ baseUrl: "http://127.0.0.1:1234", type: "openai" });
        TestRunner.assertEqual(url, "http://127.0.0.1:1234/v1/chat/completions");
    });

    // === 模型列表解析 ===
    await test("parseModelList: Ollama format", function() {
        var data = { models: [{ name: "qwen2.5:7b" }, { name: "llama3.1:8b" }] };
        var result = parseModelList(data, "ollama");
        TestRunner.assertDeepEqual(result, ["qwen2.5:7b", "llama3.1:8b"]);
    });

    await test("parseModelList: OpenAI format", function() {
        var data = { data: [{ id: "gpt-4o" }, { id: "gpt-3.5-turbo" }] };
        var result = parseModelList(data, "openai");
        TestRunner.assertDeepEqual(result, ["gpt-4o", "gpt-3.5-turbo"]);
    });

    await test("parseModelList: empty Ollama models", function() {
        var result = parseModelList({ models: [] }, "ollama");
        TestRunner.assertDeepEqual(result, []);
    });

    await test("parseModelList: null data", function() {
        TestRunner.assertDeepEqual(parseModelList(null, "ollama"), []);
        TestRunner.assertDeepEqual(parseModelList(null, "openai"), []);
    });

    await test("parseModelList: missing fields", function() {
        TestRunner.assertDeepEqual(parseModelList({}, "ollama"), []);
        TestRunner.assertDeepEqual(parseModelList({}, "openai"), []);
    });

    // === 单后端检测（Mock fetch）===
    await test("detectBackend: Ollama success", async function() {
        window.fetch = function() {
            return Promise.resolve({
                ok: true,
                json: function() { return Promise.resolve({ models: [{ name: "qwen2.5:7b" }] }); }
            });
        };

        var result = await detectBackend("http://127.0.0.1:11434", "ollama", 1000);
        TestRunner.assert(result.success === true, "should succeed");
        TestRunner.assertDeepEqual(result.models, ["qwen2.5:7b"]);
        TestRunner.assertEqual(result.baseUrl, "http://127.0.0.1:11434");
        TestRunner.assertEqual(result.type, "ollama");
    });

    await test("detectBackend: OpenAI success", async function() {
        window.fetch = function() {
            return Promise.resolve({
                ok: true,
                json: function() { return Promise.resolve({ data: [{ id: "gpt-4o" }] }); }
            });
        };

        var result = await detectBackend("http://127.0.0.1:1234", "openai", 1000);
        TestRunner.assert(result.success === true);
        TestRunner.assertDeepEqual(result.models, ["gpt-4o"]);
    });

    await test("detectBackend: connection refused", async function() {
        window.fetch = function() { return Promise.reject(new TypeError("Failed to fetch")); };

        var result = await detectBackend("http://127.0.0.1:9999", "ollama", 1000);
        TestRunner.assert(result.success === false);
        TestRunner.assertEqual(result.error, "Failed to fetch");
    });

    await test("detectBackend: HTTP 404", async function() {
        window.fetch = function() { return Promise.resolve({ ok: false, status: 404 }); };

        var result = await detectBackend("http://127.0.0.1:11434", "ollama", 1000);
        TestRunner.assert(result.success === false);
        TestRunner.assertEqual(result.error, "HTTP 404");
    });

    await test("detectBackend: empty model list", async function() {
        window.fetch = function() {
            return Promise.resolve({
                ok: true,
                json: function() { return Promise.resolve({ models: [] }); }
            });
        };

        var result = await detectBackend("http://127.0.0.1:11434", "ollama", 1000);
        TestRunner.assert(result.success === false);
        TestRunner.assertEqual(result.error, "No models found");
    });

    await test("detectBackend: timeout", async function() {
        window.fetch = function(url, options) {
            return new Promise(function(resolve, reject) {
                if (options && options.signal) {
                    options.signal.addEventListener("abort", function() {
                        var err = new Error("The operation was aborted");
                        err.name = "AbortError";
                        reject(err);
                    });
                }
            });
        };

        var result = await detectBackend("http://127.0.0.1:11434", "ollama", 100);
        TestRunner.assert(result.success === false);
        TestRunner.assertEqual(result.error, "Timeout");
    });

    // === localStorage 持久化 ===
    await test("saveBackendConfig and loadBackendConfig", function() {
        var config = {
            name: "Ollama",
            baseUrl: "http://127.0.0.1:11434",
            type: "ollama",
            model: "qwen2.5:7b",
            apiKey: ""
        };
        saveBackendConfig(config);
        var loaded = loadBackendConfig();
        TestRunner.assertDeepEqual(loaded, config);
        localStorage.removeItem(CONFIG.backendKey);
    });

    await test("loadBackendConfig: returns null when empty", function() {
        localStorage.removeItem(CONFIG.backendKey);
        TestRunner.assertEqual(loadBackendConfig(), null);
    });

    await test("loadBackendConfig: handles invalid JSON", function() {
        localStorage.setItem(CONFIG.backendKey, "not-json{{{");
        TestRunner.assertEqual(loadBackendConfig(), null);
        localStorage.removeItem(CONFIG.backendKey);
    });

    // === 自动检测（Mock fetch）===
    await test("autoDetect: uses saved config first", async function() {
        saveBackendConfig({
            name: "Ollama",
            baseUrl: "http://127.0.0.1:11434",
            type: "ollama",
            model: "qwen2.5:7b",
            apiKey: ""
        });

        window.fetch = function(url) {
            if (url.indexOf("/api/tags") !== -1) {
                return Promise.resolve({
                    ok: true,
                    json: function() {
                        return Promise.resolve({
                            models: [{ name: "qwen2.5:7b" }, { name: "llama3.1:8b" }]
                        });
                    }
                });
            }
            return Promise.reject(new Error("Unexpected URL: " + url));
        };

        var result = await autoDetect();
        TestRunner.assert(result !== null, "should find backend");
        TestRunner.assertEqual(result.baseUrl, "http://127.0.0.1:11434");
        TestRunner.assertEqual(result.model, "qwen2.5:7b");
        TestRunner.assertEqual(result.models.length, 2);

        localStorage.removeItem(CONFIG.backendKey);
    });

    await test("autoDetect: falls back when saved model deleted", async function() {
        saveBackendConfig({
            name: "Ollama",
            baseUrl: "http://127.0.0.1:11434",
            type: "ollama",
            model: "deleted-model:7b",
            apiKey: ""
        });

        window.fetch = function() {
            return Promise.resolve({
                ok: true,
                json: function() {
                    return Promise.resolve({ models: [{ name: "qwen2.5:7b" }] });
                }
            });
        };

        var result = await autoDetect();
        TestRunner.assert(result !== null, "should find backend");
        TestRunner.assertEqual(result.model, "qwen2.5:7b");

        localStorage.removeItem(CONFIG.backendKey);
    });

    await test("autoDetect: scans defaults when no saved config", async function() {
        localStorage.removeItem(CONFIG.backendKey);

        window.fetch = function(url) {
            if (url.indexOf("11434") !== -1) {
                return Promise.reject(new TypeError("Failed to fetch"));
            }
            if (url.indexOf("1234") !== -1) {
                return Promise.resolve({
                    ok: true,
                    json: function() {
                        return Promise.resolve({ data: [{ id: "some-model" }] });
                    }
                });
            }
            return Promise.reject(new TypeError("Failed to fetch"));
        };

        var result = await autoDetect();
        TestRunner.assert(result !== null, "should find backend");
        TestRunner.assertEqual(result.name, "LM Studio");

        localStorage.removeItem(CONFIG.backendKey);
    });

    await test("autoDetect: returns null when all fail", async function() {
        localStorage.removeItem(CONFIG.backendKey);
        window.fetch = function() { return Promise.reject(new TypeError("Failed to fetch")); };

        var result = await autoDetect();
        TestRunner.assertEqual(result, null);
    });

    // 恢复原始 fetch
    window.fetch = originalFetch;
}
