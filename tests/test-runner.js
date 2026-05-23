// ========== 极简测试框架（支持异步）==========
var TestRunner = {
    results: [],
    passed: 0,
    failed: 0,

    test: async function(name, fn) {
        try {
            await fn();
            this.results.push({ name: name, status: "pass" });
            this.passed++;
        } catch (e) {
            this.results.push({ name: name, status: "fail", error: e.message });
            this.failed++;
        }
    },

    assert: function(condition, message) {
        if (!condition) throw new Error(message || "Assertion failed");
    },

    assertEqual: function(actual, expected, message) {
        if (actual !== expected) {
            var info = message ? message + " | " : "";
            throw new Error(
                info + "Expected: " + JSON.stringify(expected) + ", Got: " + JSON.stringify(actual)
            );
        }
    },

    assertDeepEqual: function(actual, expected, message) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            var info = message ? message + " | " : "";
            throw new Error(
                info + "Expected: " + JSON.stringify(expected) + ", Got: " + JSON.stringify(actual)
            );
        }
    },

    render: function() {
        var div = document.getElementById("results");
        if (this.results.length === 0) {
            div.innerHTML = '<div class="no-tests">No tests found.</div>';
            return;
        }

        var html = "";
        for (var i = 0; i < this.results.length; i++) {
            var r = this.results[i];
            var icon = r.status === "pass" ? "✓" : "✗";
            var detail = r.error ? " — " + r.error : "";
            html += '<div class="result-line ' + r.status + '">' + icon + " " + r.name + detail + "</div>";
        }
        html += '<div class="summary ' + (this.failed > 0 ? "has-fail" : "all-pass") + '">';
        html += this.passed + " passed, " + this.failed + " failed, " + this.results.length + " total";
        html += "</div>";
        div.innerHTML = html;
    },

    reset: function() {
        this.results = [];
        this.passed = 0;
        this.failed = 0;
        document.getElementById("results").innerHTML = "";
    }
};

async function test(name, fn) {
    await TestRunner.test(name, fn);
}

async function runAllTests() {
    TestRunner.reset();
    if (typeof runUtilsTests === "function") await runUtilsTests();
    // alert("Running all tests. Click OK to start.");
    if (typeof runConversationTests === "function") await runConversationTests();
    if (typeof runDetectionTests === "function") await runDetectionTests();
    if (typeof runErrorTests === "function") await runErrorTests();
    TestRunner.render();
}

document.getElementById("btnRun").addEventListener("click", runAllTests);
