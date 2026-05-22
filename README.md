```markdown
# Ollama Chat UI

A lightweight, zero-dependency chat interface for local LLMs, powered by [Ollama](https://ollama.com) API. Pure HTML/CSS/JS, no build tools required — just double-click to start.

[中文文档](README_zh.md)

![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-0.2-green)

## Features

- **Zero dependencies** — No npm, no Node.js, no build tools
- **Multi-tab conversations** — Run multiple independent chats simultaneously
- **Streaming output** — Typewriter effect, real-time generation
- **Multi-turn context** — Automatic history propagation
- **Markdown rendering** — Headings, lists, tables, blockquotes, bold/italic
- **Code highlighting** — Dozens of languages with line numbers and one-click copy
- **Code folding** — Long code blocks auto-collapse
- **Chat search** — `Ctrl + /` to search, highlight matches, navigate up/down
- **Tree directory** — Right-side quick navigation, hover to expand, click to locate
- **Export conversations** — Markdown and JSON formats
- **Quick prompt templates** — Customizable, one-click to fill
- **Font size control** — A-/A+ buttons with persistent settings
- **Smart scroll** — Browse history freely while generating
- **Stop generation** — Interrupt model output at any time
- **Dark theme** — Dracula style with glassmorphism directory panel
- **Local storage** — All conversations saved in browser localStorage

## Quick Start

### 1. Install Ollama

Download and install from [ollama.com](https://ollama.com).

### 2. Download a model

```bash
ollama pull qwen2.5:7b
```

### 3. Start Ollama

```bash
ollama serve
```

### 4. Open the interface

Double-click `index.html` to open it in your browser.

## Configuration

Edit `js/config.js` to customize:

```javascript
const CONFIG = {
    model: "qwen2.5:7b",                       // Model name
    apiUrl: "http://127.0.0.1:11434/api/chat",  // Ollama API endpoint
    defaultTemplates: [                          // Default prompt templates
        "Write an example in Python",
        "Explain this concept",
        "Optimize this code",
    ]
};
```

Supports all Ollama-compatible models:

- `qwen2.5:7b` — Chinese & English chat
- `llama3.1:8b` — English chat
- `deepseek-llm:7b-base` — Creative writing
- `codellama:7b` — Code generation

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Shift + Enter` | New line in input |
| `Ctrl + /` | Toggle search |
| `Enter` (in search) | Next match |
| `Shift + Enter` (in search) | Previous match |
| `Esc` | Close search |

## Project Structure

```
ollama-chat-ui/
├── index.html              Entry page
├── css/
│   └── style.css           All styles (dark theme, spacing system)
├── js/
│   ├── config.js           Configuration (model, API, templates)
│   ├── utils.js            Utility functions (export, formatting)
│   ├── markdown.js         Markdown rendering + code highlighting
│   ├── conversation.js     Conversation data management + persistence
│   ├── tabs.js             Tab bar rendering
│   ├── renderer.js         Chat rendering + search + tree directory
│   ├── sender.js           Message sending + streaming + stop
│   └── app.js              Event binding + font + export + templates
└── README.md
```

## Browser Compatibility

| Browser | Support |
|---------|---------|
| Chrome 90+ | Full support |
| Edge 90+ | Full support |
| Firefox 90+ | Full support |
| Safari 15+ | Basic support |

## Screenshot

```
┌──────────────────────────────────────────────────────┐
│  New Chat +           ⤓  A- 15 A+                    │
├──────────────────────────────────────────────────────┤
│                                              ┌──────┐│
│  User: Write a poem about spring      Poem     ─││
│  Spring breeze touches the willows... Translate  ─││
│  Fine rain moistens the earth.         Optimize  ─││
│                                              └──────┘│
│  User: Translate to English                          │
│  Spring breeze touches the willows...               │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │                                     ●        │    │
│  └──────────────────────────────────────────────┘    │
│  v0.2 · Powered by Ollama · Fully local · No data leaks│
└──────────────────────────────────────────────────────┘
```

## Why Ollama Chat UI?

| Compare | Ollama Chat UI | Open WebUI | Browser Extensions |
|---------|---------------|------------|-------------------|
| Install | Double-click | Needs Docker | Needs extension |
| Size | < 100KB | ~1GB | ~50MB |
| Dependencies | None | Docker + Python | Browser-specific |
| Offline | Fully offline | Needs server | Needs server |
| Customization | Edit JS files | Complex config | Limited by API |

## License

MIT License

## Acknowledgments

- [Ollama](https://ollama.com) — Local LLM runtime engine
- [marked.js](https://github.com/markedjs/marked) — Markdown parsing
- [highlight.js](https://github.com/highlightjs/highlight.js) — Code syntax highlighting

```
