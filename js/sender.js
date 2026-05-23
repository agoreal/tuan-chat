// ========== 发送消息 ==========

// 确保全局变量存在（可能已在其他文件声明）
if (typeof isGenerating === "undefined") window.isGenerating = false;
if (typeof abortController === "undefined") window.abortController = null;

/**
 * 解析流式响应的一行
 */
function parseStreamLine(line, type) {
    try {
        if (type === "ollama") {
            var data = JSON.parse(line);
            return { content: data.message ? data.message.content : "", done: data.done };
        } else {
            // OpenAI 格式
            if (line.indexOf("data: ") !== 0) return null;
            var jsonStr = line.slice(6);
            if (jsonStr === "[DONE]") return { content: "", done: true };
            var data = JSON.parse(jsonStr);
            if (!data.choices || !data.choices[0]) return null;
            var delta = data.choices[0].delta;
            return { content: delta ? (delta.content || "") : "", done: false };
        }
    } catch (e) {
        return null;
    }
}

async function send() {
    if (isGenerating) return;

    var input = document.getElementById("userInput");
    var text = input.value.trim();
    if (!text) return;

    // 检查后端
    if (!currentBackend) {
        showToast("未检测到后端服务，请先在设置中配置", "error");
        return;
    }

    var conv = getActive();
    if (!conv) return;

    // 显示用户消息
    conv.messages.push({ role: "user", content: text });
    saveToStorage();
    autoTitle(conv);
    input.value = "";
    autoResize(input);

    var chatBox = document.getElementById("chatBox");
    var scrollBtn = document.getElementById("btnScrollBottom");
    var wasAtBottom = true;

    if (!chatBox) {
        renderChat();
        chatBox = document.getElementById("chatBox");
    } else {
        wasAtBottom = isAtBottom(chatBox);

        var userDiv = document.createElement("div");
        userDiv.className = "message user";
        userDiv.dataset.msgIndex = conv.messages.length - 1;
        userDiv.textContent = text;
        chatBox.appendChild(userDiv);
    }

    // 助手消息占位
    const assistantDiv = document.createElement("div");
    assistantDiv.className = "message assistant";
    assistantDiv.dataset.msgIndex = conv.messages.length;
    showLoading(assistantDiv);
    chatBox.appendChild(assistantDiv);
    // 记录流式状态
    streamingState = {
        convId: conv.id,
        content: "",
        element: assistantDiv
    };

    if (wasAtBottom) scrollToBottom();

    // 切换按钮状态
    document.getElementById("btnSend").classList.add("hidden");
    document.getElementById("btnStop").classList.remove("hidden");
    isGenerating = true;
    abortController = new AbortController();

    var content = "";
    var chatUrl = getChatUrl(currentBackend);
    var headers = { "Content-Type": "application/json" };

    if (currentBackend.apiKey) {
        headers["Authorization"] = "Bearer " + currentBackend.apiKey;
    }

    var body = {
        model: currentBackend.model,
        messages: conv.messages,
        stream: true
    };
    // 显示加载提示（Ollama 首次加载模型可能需要较长时间）
    let loadingTimer = setTimeout(() => {
        showToast("模型正在加载中，首次响应可能需要较长时间...", "info");
    }, 5000);
    try {
        var response = await fetch(chatUrl, {
            method: "POST",
            headers: headers,
            body: JSON.stringify(body),
            signal: abortController.signal
        });
        clearTimeout(loadingTimer);
        if (!response.ok) {
            var errorText = "";
            try { errorText = await response.text(); } catch (e) { }
            throw new Error("HTTP " + response.status + ": " + errorText);
        }

        var reader = response.body.getReader();
        var decoder = new TextDecoder();
        var buffer = "";

        while (true) {
            var result = await reader.read();
            if (result.done) break;

            buffer += decoder.decode(result.value, { stream: true });
            var lines = buffer.split("\n");
            buffer = lines.pop();

            for (var i = 0; i < lines.length; i++) {
                var line = lines[i].trim();
                if (!line) continue;

                var parsed = parseStreamLine(line, currentBackend.type);
                if (!parsed) continue;
                if (parsed.done) break;
                if (parsed.content) {
                    content += parsed.content;
                    streamingState.content = content;
                    if (streamingState.element) {
                        streamRender(streamingState.element, content);
                    }
                }
            }

            wasAtBottom = isAtBottom(chatBox);
            if (wasAtBottom) scrollToBottom();
            if (scrollBtn) {
                scrollBtn.classList.toggle("hidden", wasAtBottom);
            }
        }

        if (content) {
            conv.messages.push({ role: "assistant", content: content });
            saveToStorage();
            autoTitle(conv);
            if (streamingState && streamingState.element) {
                streamingState.element.innerHTML = renderMarkdown(content);
                streamingState.element.dataset.msgIndex = conv.messages.length - 1;
            }
        }

        // 更新目录
        if (treeState.entries.length > 0) {
            var toc = document.getElementById("toc");
            if (toc) toc.remove();
            buildTree();
        }

    } catch (e) {
        if (e.name === "AbortError") {
            if (content) {
                conv.messages.push({ role: "assistant", content: content + "\n\n*[已停止]*" });
                saveToStorage();
                if (streamingState && streamingState.element) {
                    streamingState.element.innerHTML = renderMarkdown(content + "\n\n*[已停止]*");
                    streamingState.element.dataset.msgIndex = conv.messages.length - 1;
                }
            } else {
                if (streamingState && streamingState.element) {
                    streamingState.element.remove();
                }
            }
            showToast("已停止生成", "info");
        } else {
            if (streamingState && streamingState.element) {
                streamingState.element.remove();
            }
            var errorMsg = e.message || "请求失败";

            if (errorMsg.indexOf("Failed to fetch") !== -1) {
                showToast("无法连接到后端服务，请检查是否启动", "error");
            } else if (errorMsg.indexOf("HTTP") !== -1) {
                showToast("请求失败: " + errorMsg, "error");
            } else {
                showToast("生成失败: " + errorMsg, "error");
            }
        }
    } finally {
        clearTimeout(loadingTimer);
        streamingState = null;
        isGenerating = false;
        abortController = null;
        document.getElementById("btnSend").classList.remove("hidden");
        document.getElementById("btnStop").classList.add("hidden");
        if (scrollBtn) scrollBtn.classList.add("hidden");
    }
}

function stopGeneration() {
    if (abortController) {
        abortController.abort();
    }
}
