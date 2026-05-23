const CONFIG = {
    // 默认值（会被 localStorage 覆盖）
    defaultModel: "qwen2.5:7b",
    model: "qwen2.5:7b",
    apiUrl: "http://127.0.0.1:11434/api/chat",
    apiKey: "",

    // 存储 keys
    storageKey: "llm_conversations",
    activeIdKey: "llm_active_id",
    fontSizeKey: "llm_font_size",
    templatesKey: "llm_templates",
    backendKey: "llm_backend",

    // 字体
    defaultFontSize: 15,
    minFontSize: 12,
    maxFontSize: 22,
    fontSizeStep: 1,

    // 默认后端列表
    defaultBackends: [
        { name: "Ollama", baseUrl: "http://127.0.0.1:11434", type: "ollama" },
        { name: "LM Studio", baseUrl: "http://127.0.0.1:1234", type: "openai" },
        { name: "llama.cpp", baseUrl: "http://127.0.0.1:8080", type: "openai" },
        { name: "text-generation-webui", baseUrl: "http://127.0.0.1:5000", type: "openai" },
    ],

    // 检测超时
    detectTimeout: 3000,

    // 默认模板
    defaultTemplates: [
        "用 Python 写一个示例",
        "解释一下这个概念",
        "帮我优化这段代码",
    ]
};
