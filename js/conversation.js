let conversations = [];
let activeId = null;
let isGenerating = false;
let abortController = null;
let streamingState = null; //{ convId, content, element }

function loadFromStorage() {
    try {
        const data = localStorage.getItem(CONFIG.storageKey);
        if (data) {
            conversations = JSON.parse(data);
            activeId = localStorage.getItem(CONFIG.activeIdKey) || (conversations[0]?.id);
        }
    } catch {}
}

function saveToStorage() {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(conversations));
    localStorage.setItem(CONFIG.activeIdKey, activeId);
}

function createConversation(title) {
    const conv = {
        id: Date.now().toString(),
        title: title || "新对话",
        messages: [],
        createdAt: new Date().toISOString()
    };
    conversations.push(conv);
    activeId = conv.id;
    saveToStorage();
    return conv;
}

function deleteConversation(id) {
    if (conversations.length <= 1) return;
    conversations = conversations.filter(c => c.id !== id);
    if (activeId === id) {
        activeId = conversations[conversations.length - 1].id;
    }
    saveToStorage();
    renderTabs();
    renderChat();
}

function switchConversation(id) {
    activeId = id;
    saveToStorage();
    renderTabs();
    renderChat();
}

function getActive() {
    return conversations.find(c => c.id === activeId);
}

function autoTitle(conv) {
    if (conv.messages.length === 1 && conv.title === "新对话") {
        const first = conv.messages[0].content;
        conv.title = first.length > CONFIG.maxTabTitleLength
            ? first.slice(0, CONFIG.maxTabTitleLength) + "..."
            : first;
        saveToStorage();
        renderTabs();
    }
}
