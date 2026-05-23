function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}
// ========== 滚动工具 ==========
function isAtBottom(el) {
    return el.scrollHeight - el.scrollTop - el.clientHeight < 50;
}

function scrollToBottom() {
    const chatBox = document.getElementById("chatBox");
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
}

function autoResize(el) {
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function getTimestamp() {
    const now = new Date();
    return now.toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

function exportAsMarkdown(conv) {
    let md = `# ${conv.title}\n\n`;
    md += `> 导出时间：${new Date().toLocaleString()}\n\n---\n\n`;

    conv.messages.forEach(m => {
        const role = m.role === "user" ? "**用户**" : "**AI**";
        md += `${role}\n\n${m.content}\n\n---\n\n`;
    });

    const filename = `${conv.title.replace(/[<>:"/\\|?*]/g, "_")}_${getTimestamp()}.md`;
    downloadFile(md, filename, "text/markdown;charset=utf-8");
}

function exportAsJson(conv) {
    const data = {
        title: conv.title,
        model: CONFIG.model,
        exportedAt: new Date().toISOString(),
        messages: conv.messages
    };

    const json = JSON.stringify(data, null, 2);
    const filename = `${conv.title.replace(/[<>:"/\\|?*]/g, "_")}_${getTimestamp()}.json`;
    downloadFile(json, filename, "application/json;charset=utf-8");
}
