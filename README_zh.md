```markdown
[English](README.md)

# Ollama Chat UI

一个轻量、零依赖的本地大模型聊天界面，基于 [Ollama](https://ollama.com) API，纯 HTML/CSS/JS 实现，无需构建工具，双击即用。

![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-0.2-green)

## 特性

- **零依赖** — 不需要 npm、不需要 Node.js、不需要构建工具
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

### 1. 安装 Ollama

前往 [ollama.com](https://ollama.com) 下载安装。

### 2. 下载模型

```bash
ollama pull qwen2.5:7b
```

### 3. 启动 Ollama

```bash
ollama serve
```

### 4. 打开界面

直接双击 `index.html`，在浏览器中打开即可。

## 配置

编辑 `js/config.js` 自定义设置：

```javascript
const CONFIG = {
    model: "qwen2.5:7b",              // 模型名称
    apiUrl: "http://127.0.0.1:11434/api/chat",  // Ollama API 地址
    defaultTemplates: [                 // 默认快捷提问模板
        "用 Python 写一个示例",
        "解释一下这个概念",
        "帮我优化这段代码",
    ]
};
```

支持所有 Ollama 兼容模型，例如：

- `qwen2.5:7b` — 中文对话
- `llama3.1:8b` — 英文对话
- `deepseek-llm:7b-base` — 续写创作
- `codellama:7b` — 代码生成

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

```
ollama-chat-ui/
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

## 截图

```
┌──────────────────────────────────────────────────────┐
│  新对话 +           ⤓  A- 15 A+                      │
├──────────────────────────────────────────────────────┤
│                                              ┌──────┐│
│  用户：写一首关于春天的诗               写一首诗  ─││
│  春风拂面柳依依，                         翻译英文  ─││
│  细雨如丝润物知。                         帮我优化  ─││
│                                              └──────┘│
│  用户：翻译成英文                                    │
│  Spring breeze touches the willows...               │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │                                     ●        │    │
│  └──────────────────────────────────────────────┘    │
│  v0.2 · 基于 Ollama · 完全本地运行 · 数据不出本机    │
└──────────────────────────────────────────────────────┘
```

## 为什么选择 Ollama Chat UI？

| 对比 | Ollama Chat UI | Open WebUI | 浏览器插件 |
|------|---------------|------------|-----------|
| 安装 | 双击即用 | 需要 Docker | 需要安装扩展 |
| 体积 | < 100KB | ~1GB | ~50MB |
| 依赖 | 无 | Docker + Python | 浏览器特定 |
| 离线 | 完全离线 | 需要服务端 | 需要服务端 |
| 自定义 | 改 JS 文件 | 复杂配置 | 受限于扩展 API |

## 许可证

MIT License

## 致谢

- [Ollama](https://ollama.com) — 本地大模型运行引擎
- [marked.js](https://github.com/markedjs/marked) — Markdown 解析
- [highlight.js](https://github.com/highlightjs/highlight.js) — 代码语法高亮

```
