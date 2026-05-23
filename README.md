# TuanChat

A lightweight, beautiful LLM chat interface that connects to any AI backend — local or cloud.

One dog named Tuanzi chats with you on any LLM.

[中文文档](README_zh.md)

![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-0.2-green)

```text
┌──────────────────────────────────────────────────────────────┐
│  TuanChat                                                     │
│                                                               │
│  Connect to any LLM backend                                  │
│  ┌──────────────┬──────────────┬──────────────┐              │
│  │ Ollama       │ OpenAI       │ DeepSeek     │              │
│  │ LM Studio    │ Claude API   │ vLLM         │              │
│  │ llamafile    │ Any OpenAI-compatible backend│             │
│  └──────────────┴──────────────┴──────────────┘              │
│                                                               │
│  Lightweight  ·  Beautiful  ·  Easy to use                   │
│  < 100KB  ·  No dependencies  ·  Double-click to start       │
└──────────────────────────────────────────────────────────────┘
```

### Why TuanChat?

**One interface for all your LLMs.** No matter where your model runs — locally on your machine or in the cloud — TuanChat connects to it through a unified, clean interface. No Docker, no Node.js, no build tools. Just double-click `index.html`.

| | TuanChat | Open WebUI | LM Studio | ChatBox |
|---|----------|------------|-----------|---------|
| Size | **< 100KB** | ~1GB | ~500MB | ~200MB |
| Install | **Double-click** | Docker | Installer | Installer |
| Dependencies | **None** | Docker + Python | Electron | Electron |
| Local models | ✓ | ✓ | ✓ | ✓ |
| Cloud APIs | ✓ | ✓ | ✗ | ✓ |
| Customization | Edit JS | Complex config | Limited | Limited |

## Features

- **Local & Cloud** — Supports Ollama, OpenAI, DeepSeek, LM Studio, vLLM, llamafile, and any OpenAI-compatible API
- **Zero dependencies** — No npm, no Node.js, no build tools. Pure HTML/CSS/JS
- **Lightweight** — Under 100KB total. Loads instantly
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

### Using Ollama (recommended for local models)

1. Install Ollama from [ollama.com](https://ollama.com)
2. Download a model: `ollama pull qwen2.5:7b`
3. Start Ollama: `ollama serve`
4. Double-click `index.html`

### Using OpenAI / DeepSeek / Cloud APIs

1. Double-click `index.html`
2. Edit `js/config.js`, set your API endpoint and key:

```javascript
const CONFIG = {
    model: "gpt-4o",
    apiUrl: "https://api.openai.com/v1/chat/completions",
    apiKey: "sk-your-api-key"
};
```

### Using LM Studio / llamafile / Other local backends

1. Start your backend (e.g. LM Studio's local server)
2. Double-click `index.html`
3. Edit `js/config.js`, set the API endpoint:

```javascript
const CONFIG = {
    model: "your-model-name",
    apiUrl: "http://127.0.0.1:1234/v1/chat/completions"
};
```

## Configuration

Edit `js/config.js` to customize:

```javascript
const CONFIG = {
    model: "qwen2.5:7b",                       // Model name
    apiUrl: "http://127.0.0.1:11434/api/chat",  // API endpoint
    apiKey: "",                                  // API key (for cloud APIs)
    defaultTemplates: [                          // Quick prompt templates
        "Write an example in Python",
        "Explain this concept",
        "Optimize this code",
    ]
};
```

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

```text
tuan-chat/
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

## License

MIT License

## Acknowledgments

- [Ollama](https://ollama.com) — Local LLM runtime engine
- [marked.js](https://github.com/markedjs/marked) — Markdown parsing
- [highlight.js](https://github.com/highlightjs/highlight.js) — Code syntax highlighting
