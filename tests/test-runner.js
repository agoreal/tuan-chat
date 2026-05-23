// ========== 极简测试框架 ==========
const TestRunner = {
    results: [],
    passed: 0,
    failed: 0,

    test(name, fn) {
        try {
            fn();
            this.results.push({ name, status: "pass" });
            this.passed++;
        } catch (e) {
            this.results.push({ name, status: "fail", error: e.message });
            this.failed++;
        }
    },

    assert(condition, message) {
        if (!condition) throw new Error(message || "Assertion failed");
    },

    assertEqual(actual, expected, message) {
        if (actual !== expected) {
            const info = message ? message + " | " : "";
            throw new Error(
                `${info}Expected: ${JSON.stringify(expected)}, Got: ${JSON.stringify(actual)}`
            );
        }
    },

    assertDeepEqual(actual, expected, message) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            const info = message ? message + " | " : "";
            throw new Error(
                `${info}Expected: ${JSON.stringify(expected)}, Got: ${JSON.stringify(actual)}`
            );
        }
    },

    render() {
        const div = document.getElementById("results");
        if (this.results.length === 0) {
            div.innerHTML = '<div class="no-tests">No tests found.</div>';
            return;
        }

        div.innerHTML = this.results.map(r => {
            const icon = r.status === "pass" ? "✓" : "✗";
            const detail = r.error ? " — " + r.error : "";
            return `<div class="result-line ${r.status}">${icon} ${r.name}${detail}</div>`;
        }).join("") + `
            <div class="summary ${this.failed > 0 ? "has-fail" : "all-pass"}">
                ${this.passed} passed, ${this.failed} failed, ${this.results.length} total
            </div>
        `;
    },

    reset() {
        this.results = [];
        this.passed = 0;
        this.failed = 0;
        document.getElementById("results").innerHTML = "";
    }
};

function test(name, fn) {
    TestRunner.test(name, fn);
}

function runAllTests() {
    TestRunner.reset();
    if (typeof runUtilsTests === "function") runUtilsTests();
    if (typeof runConversationTests === "function") runConversationTests();
    if (typeof runDetectionTests === "function") runDetectionTests();
    if (typeof runErrorTests === "function") runErrorTests();
    TestRunner.render();
}

document.getElementById("btnRun").addEventListener("click", runAllTests);
