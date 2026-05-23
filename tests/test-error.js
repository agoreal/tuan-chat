// ========== 错误处理测试 ==========
async function runErrorTests() {
    var originalFetch = window.fetch;

    // === parseStreamLine ===
    if (typeof parseStreamLine === "function") {
        await test("parseStreamLine: Ollama format", function() {
            var result = parseStreamLine('{"message":{"role":"assistant","content":"Hi"},"done":false}', "ollama");
            TestRunner.assertEqual(result.content, "Hi");
            TestRunner.assertEqual(result.done, false);
        });

        await test("parseStreamLine: Ollama done", function() {
            var result = parseStreamLine('{"message":{"role":"assistant","content":""},"done":true}', "ollama");
            TestRunner.assertEqual(result.done, true);
        });

        await test("parseStreamLine: OpenAI format", function() {
            var result = parseStreamLine('data: {"choices":[{"delta":{"content":"Hello"}}]}', "openai");
            TestRunner.assertEqual(result.content, "Hello");
            TestRunner.assertEqual(result.done, false);
        });

        await test("parseStreamLine: OpenAI DONE", function() {
            var result = parseStreamLine("data: [DONE]", "openai");
            TestRunner.assertEqual(result.done, true);
        });

        await test("parseStreamLine: OpenAI non-data line", function() {
            var result = parseStreamLine("", "openai");
            TestRunner.assertEqual(result, null);
        });

        await test("parseStreamLine: invalid JSON", function() {
            var result = parseStreamLine("not-json", "ollama");
            TestRunner.assertEqual(result, null);
        });

        await test("parseStreamLine: OpenAI empty delta", function() {
            var result = parseStreamLine('data: {"choices":[{"delta":{}}]}', "openai");
            TestRunner.assertEqual(result.content, "");
            TestRunner.assertEqual(result.done, false);
        });
    } else {
        test("parseStreamLine: SKIP — sender.js not loaded", function() {
            TestRunner.assert(true, "Skipped");
        });
    }

    // === detectOS ===
    if (typeof detectOS === "function") {
        await test("detectOS: returns a valid value", function() {
            var os = detectOS();
            TestRunner.assert(
                ["windows", "macos", "linux", "unknown"].indexOf(os) !== -1,
                "OS should be one of windows/macos/linux/unknown, got: " + os
            );
        });
    } else {
        test("detectOS: SKIP — renderer.js not loaded", function() {
            TestRunner.assert(true, "Skipped");
        });
    }

    // === getChatUrl ===
    await test("getChatUrl: Ollama", function() {
        var url = getChatUrl({ baseUrl: "http://127.0.0.1:11434", type: "ollama" });
        TestRunner.assertEqual(url, "http://127.0.0.1:11434/api/chat");
    });

    await test("getChatUrl: OpenAI", function() {
        var url = getChatUrl({ baseUrl: "http://127.0.0.1:1234", type: "openai" });
        TestRunner.assertEqual(url, "http://127.0.0.1:1234/v1/chat/completions");
    });

    // 恢复
    window.fetch = originalFetch;
}
