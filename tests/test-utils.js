// ========== 工具函数测试 ==========
// 需要加载 js/utils.js 才能运行这些测试
// 这里先写好结构，后续集成时接入

function runUtilsTests() {
    // escapeHtml 测试
    if (typeof escapeHtml === "function") {
        test("escapeHtml: escapes < and >", () => {
            TestRunner.assertEqual(escapeHtml("<div>"), "&lt;div&gt;");
        });

        test("escapeHtml: escapes &", () => {
            TestRunner.assertEqual(escapeHtml("a & b"), "a &amp; b");
        });

        test("escapeHtml: escapes quotes", () => {
            TestRunner.assertEqual(escapeHtml('"hello"'), "&quot;hello&quot;");
        });

        test("escapeHtml: normal text unchanged", () => {
            TestRunner.assertEqual(escapeHtml("hello world"), "hello world");
        });

        test("escapeHtml: empty string", () => {
            TestRunner.assertEqual(escapeHtml(""), "");
        });

        test("escapeHtml: all special chars", () => {
            TestRunner.assertEqual(
                escapeHtml("<script>alert('xss')</script>"),
                "&lt;script&gt;alert(&#x27;xss&#x27;)&lt;/script&gt;"
            );
        });
    } else {
        test("escapeHtml: SKIP — utils.js not loaded", () => {
            TestRunner.assert(true, "Skipped");
        });
    }
}
