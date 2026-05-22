const CONFIG = {
    // 模型配置
    model: "qwen2.5:7b",
    apiUrl: "http://127.0.0.1:11434/api/chat",

    // 存储
    storageKey: "llm_conversations",
    activeIdKey: "llm_active_id",
    fontSizeKey: "llm_font_size",
    templatesKey: "llm_templates",

    // 渲染
    streamThrottleMs: 50,
    maxTabTitleLength: 20,
    codeCollapseThreshold: 15,
    codePreviewLines: 10,

    // 字体
    defaultFontSize: 15,
    minFontSize: 12,
    maxFontSize: 22,
    fontSizeStep: 1,

    // 快捷提问模板（默认，用户可自定义）
    defaultTemplates: [
        "用 Python 写一个示例",
        "解释一下这个概念",
        "帮我优化这段代码",
        "翻译成英文",
        "总结一下要点",
        "给我一个方案"
    ]
};
