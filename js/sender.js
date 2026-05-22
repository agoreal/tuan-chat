async function send() {
    if (isGenerating) return;

    const input = document.getElementById("userInput");
    const msg = input.value.trim();
    if (!msg) return;

    const conv = getActive();
    conv.messages.push({ role: "user", content: msg });
    autoTitle(conv);

    input.value = "";
    autoResize(input);
    renderChat();

    conv.messages.push({ role: "assistant", content: "" });
    renderChat();

    const chatBox = document.getElementById("chatBox");
    const assistantDiv = chatBox.lastElementChild;

    // 显示加载动画
    showLoading(assistantDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    isGenerating = true;
    document.getElementById("btnSend").classList.add("hidden");
    document.getElementById("btnStop").classList.remove("hidden");
    abortController = new AbortController();

    let lastRenderTime = 0;
    let firstToken = true;

    try {
        const response = await fetch(CONFIG.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: CONFIG.model,
                messages: conv.messages.slice(0, -1).map(m => ({
                    role: m.role,
                    content: m.content
                })),
                stream: true
            }),
            signal: abortController.signal
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n").filter(Boolean);

            for (const line of lines) {
                try {
                    const json = JSON.parse(line);
                    const content = json.message?.content || "";

                    if (!content) continue;

                    // 收到第一个 token，清除加载动画
                    if (firstToken) {
                        assistantDiv.innerHTML = "";
                        firstToken = false;
                    }

                    conv.messages[conv.messages.length - 1].content += content;

                    const now = Date.now();
                    if (now - lastRenderTime > CONFIG.streamThrottleMs) {
                        const isAtBottom = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 50;

                        streamRender(assistantDiv, conv.messages[conv.messages.length - 1].content);
                        lastRenderTime = now;

                        if (isAtBottom) {
                            chatBox.scrollTop = chatBox.scrollHeight;
                        }
                    }
                } catch {}
            }
        }

        const isAtBottom = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 50;
        streamRender(assistantDiv, conv.messages[conv.messages.length - 1].content);
        if (isAtBottom) {
            chatBox.scrollTop = chatBox.scrollHeight;
        }

    } catch (err) {
        if (err.name === "AbortError") {
            const current = conv.messages[conv.messages.length - 1].content;
            if (current) {
                conv.messages[conv.messages.length - 1].content += "\n\n*[已中止]*";
            } else {
                conv.messages[conv.messages.length - 1].content = "*[已中止]*";
            }
            streamRender(assistantDiv, conv.messages[conv.messages.length - 1].content);
        } else {
            conv.messages[conv.messages.length - 1].content = "请求失败: " + err.message;
            streamRender(assistantDiv, conv.messages[conv.messages.length - 1].content);
        }
    }

    isGenerating = false;
    abortController = null;
    document.getElementById("btnStop").classList.add("hidden");
    document.getElementById("btnSend").classList.remove("hidden");
    saveToStorage();
}

function stopGeneration() {
    if (abortController) {
        abortController.abort();
    }
}
