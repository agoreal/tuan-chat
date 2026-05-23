# TuanChat

一个轻量、好看的大语言模型聊天界面，支持本地和云端任意后端。

一只叫团子的泰迪犬陪你聊任何大模型。

![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-0.2-green)

```text
┌──────────────────────────────────────────────────────────────┐
│  TuanChat                                                     │
│                                                               │
│  连接任意 LLM 后端                                           │
│  ┌──────────────┬──────────────┬──────────────┐              │
│  │ Ollama       │ OpenAI       │ DeepSeek     │              │
│  │ LM Studio    │ Claude API   │ vLLM         │              │
│  │ llamafile    │ 任意兼容 OpenAI API 的后端    │             │
│  └──────────────┴──────────────┴──────────────┘              │
│                                                               │
│  轻量  ·  好看  ·  易用                                      │
│  < 100KB  ·  零依赖  ·  双击即用                              │
└──────────────────────────────────────────────────────────────┘
```

### 为什么选择 TuanChat

**一个界面，连接所有大模型。** 无论模型跑在你的电脑上还是云端，TuanChat 都能通过统一的界面连接。不需要 Docker、不需要 Node.js、不需要构建工具，双击 `index.html` 就能用。

| | TuanChat | Open WebUI | LM Studio | ChatBox |
|---|----------|------------|-----------|---------|
| 体积 | **< 100KB** | ~1GB | ~500MB | ~200MB |
| 安装 | **双击即用** | 需要 Docker | 安装包 | 安装包 |
| 依赖 | **零** | Docker + Python | Electron | Electron |
| 本地模型 | ✓ | ✓ | ✓ | ✓ |
| 云端 API | ✓ | ✓ | ✗ | ✓ |
| 自定义 | 改 JS 文件 | 复杂配置 | 受限 | 受限 |

## 特性

- **本地 + 云端** — 支持 Ollama、OpenAI、DeepSeek、LM Studio、vLLM、llamafile 及所有兼容 OpenAI API 的后端
- **零依赖** — 不需要 npm、不需要 Node.js、不需要构建工具，纯 HTML/CSS/JS
- **极轻量** — 总体积不到 100KB，秒开
- **多标签对话** — 同时进行多个独立对话
- **流式输出** — 打字机效果，实时生成
- **多轮上下文** — 自动传递历史消息
- **Markdown 渲染** — 标题、列表、表格、引用、粗斜体
- **代码高亮** — 支持几十种编程语言，带行号和一键复制
- **代码折叠** — 长代码块自动折叠
- **对话搜索** — `Ctrl + /` 打开搜索，高亮匹配，上下跳转
- **节点树目录** — 右侧快速导航，hover 展开详情，点击定位
- **导出对话** — 支持 Markdown 和 JSON 格式
- **快捷提问模板** — 可自定义常用提问，一键填入
- **字体大小调节** — A-/A+ 按钮，设置持久化
- **智能滚动** — 生成时自由翻阅历史，不被打扰
- **停止生成** — 随时中断模型输出
- **暗色主题** — Dracula 风格，高斯模糊目录面板
- **数据本地存储** — 所有对话保存在浏览器 localStorage

## 快速开始

### 使用 Ollama（本地模型推荐）

1. 前往 [ollama.com](https://ollama.com) 安装 Ollama
2. 下载模型：`ollama pull qwen2.5:7b`
3. 启动 Ollama：`ollama serve`
4. 双击 `index.html`

### 使用 OpenAI / DeepSeek 等云端 API

1. 双击 `index.html`
2. 编辑 `js/config.js`，填入你的 API 地址和密钥：

```javascript
const CONFIG = {
    model: "gpt-4o",
    apiUrl: "https://api.openai.com/v1/chat/completions",
    apiKey: "sk-your-api-key"
};
```

### 使用 LM Studio / llamafile 等本地后端

1. 启动你的后端（如 LM Studio 的本地服务器）
2. 双击 `index.html`
3. 编辑 `js/config.js`，设置 API 地址：

```javascript
const CONFIG = {
    model: "your-model-name",
    apiUrl: "http://127.0.0.1:1234/v1/chat/completions"
};
```

## 配置

编辑 `js/config.js` 自定义设置：

```javascript
const CONFIG = {
    model: "qwen2.5:7b",                       // 模型名称
    apiUrl: "http://127.0.0.1:11434/api/chat",  // API 地址
    apiKey: "",                                  // API 密钥（云端 API 用）
    defaultTemplates: [                          // 默认快捷提问模板
        "用 Python 写一个示例",
        "解释一下这个概念",
        "帮我优化这段代码",
    ]
};
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Enter` | 发送消息 |
| `Shift + Enter` | 输入框换行 |
| `Ctrl + /` | 打开/关闭搜索 |
| `Enter`（搜索框内） | 下一个匹配 |
| `Shift + Enter`（搜索框内） | 上一个匹配 |
| `Esc` | 关闭搜索 |

## 项目结构

```text
tuan-chat/
├── index.html              入口页面
├── css/
│   └── style.css           全部样式（暗色主题、间距系统）
├── js/
│   ├── config.js           配置常量（模型、API、模板）
│   ├── utils.js            工具函数（导出、格式化）
│   ├── markdown.js         Markdown 渲染 + 代码高亮
│   ├── conversation.js     对话数据管理 + 持久化
│   ├── tabs.js             标签栏渲染
│   ├── renderer.js         聊天渲染 + 搜索 + 节点树目录
│   ├── sender.js           消息发送 + 流式接收 + 停止
│   └── app.js              事件绑定 + 字体 + 导出 + 模板
└── README.md
```

## 浏览器兼容

| 浏览器 | 支持 |
|--------|------|
| Chrome 90+ | 完全支持 |
| Edge 90+ | 完全支持 |
| Firefox 90+ | 完全支持 |
| Safari 15+ | 基本支持 |

## 许可证

MIT License

## 致谢

- [Ollama](https://ollama.com) — 本地大模型运行引擎
- [marked.js](https://github.com/markedjs/marked) — Markdown 解析
- [highlight.js](https://github.com/highlightjs/highlight.js) — 代码语法高亮
