/* ==========================================================================
   LexiScan — Frontend Interactions
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ----------------------------------------------------------------------
    // 1. Responsive Sidebar & Active Navigation
    // ----------------------------------------------------------------------
    const sidebar = document.getElementById("sidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-nav]"));
    const activeSectionLabel = document.getElementById("activeSectionLabel");

    const sectionTitles = {
        dashboard: "Dashboard",
        analyzer: "Analyzer",
        results: "Token Stream",
        "symbol-table": "Symbol Table",
        history: "Analysis History",
        about: "About"
    };

    function setSidebarOpen(isOpen) {
        if (!sidebar || !sidebarOverlay || !menuToggle) return;
        sidebar.classList.toggle("open", isOpen);
        sidebarOverlay.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    }

    if (menuToggle) {
        menuToggle.addEventListener("click", () => {
            const isOpen = !sidebar.classList.contains("open");
            setSidebarOpen(isOpen);
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", () => setSidebarOpen(false));
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && sidebar && sidebar.classList.contains("open")) {
            setSidebarOpen(false);
        }
    });

    function setActiveNav(navId) {
        navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.nav === navId);
        });
        if (activeSectionLabel && sectionTitles[navId]) {
            activeSectionLabel.textContent = sectionTitles[navId];
        }
    }

    let navLockUntil = 0;

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navLockUntil = Date.now() + 650;
            setActiveNav(link.dataset.nav);
            if (window.innerWidth <= 900) {
                setSidebarOpen(false);
            }
        });
    });

    const observedSections = ["dashboard", "analyzer", "results", "symbol-table", "history", "about"]
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    if ("IntersectionObserver" in window && observedSections.length > 0) {
        const observer = new IntersectionObserver(
            (entries) => {
                if (Date.now() < navLockUntil) return;
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length > 0) {
                    setActiveNav(visible[0].target.id);
                }
            },
            {
                rootMargin: "-15% 0px -35% 0px",
                threshold: [0.05, 0.25, 0.5]
            }
        );

        observedSections.forEach((section) => observer.observe(section));
    }

    // ----------------------------------------------------------------------
    // 2. Code Editor Line Numbers, Metrics, Sample & Clear
    // ----------------------------------------------------------------------
    const codeInput = document.getElementById("codeInput");
    const lineNumbers = document.getElementById("lineNumbers");
    const editorMetrics = document.getElementById("editorMetrics");
    const loadSampleBtn = document.getElementById("loadSampleBtn");
    const clearCodeBtn = document.getElementById("clearCodeBtn");
    const analyzerForm = document.getElementById("analyzerForm");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const analyzeBtnLabel = document.getElementById("analyzeBtnLabel");
    const editorLoadingOverlay = document.getElementById("editorLoadingOverlay");

    const SAMPLE_C_CODE = `/* LexiScan Sample C Program */
int main() {
    int count = 5;
    float average = 12.75;
    char grade = 'A';
    const char *label = "LexiScan";

    // Loop and conditional check
    for (int i = 0; i < count; i++) {
        if (i >= 2 && average != 0.0) {
            average += 1.5;
        }
    }

    return 0;
}`;

    const PRESET_SNIPPETS = {
        basic: SAMPLE_C_CODE,
        struct: `/* Struct & Switch Example */
struct TokenNode {
    int line;
    float weight;
};

int classify(int mode) {
    switch (mode) {
        case 1:
            return 100;
        case 2:
            return 200;
        default:
            return 0;
    }
}`,
        errors: `/* Lexical Error Detection Demo */
int main() {
    int validValue = 42;
    int badSymbol = 10 @ 2;
    float currency = 99.5 $ 1;
    return validValue;
}`
    };

    const cursorPosition = document.getElementById("cursorPosition");

    function updateCursorPosition() {
        if (!codeInput || !cursorPosition) return;
        const pos = codeInput.selectionStart || 0;
        const before = codeInput.value.slice(0, pos);
        const linesBefore = before.split("\n");
        const ln = linesBefore.length;
        const col = linesBefore[linesBefore.length - 1].length + 1;
        cursorPosition.textContent = `Ln ${ln}, Col ${col}`;
    }

    function updateEditorState() {
        if (!codeInput) return;

        const text = codeInput.value;
        const lines = text.length > 0 ? text.split("\n").length : 1;

        if (lineNumbers) {
            const numbers = [];
            for (let i = 1; i <= lines; i++) {
                numbers.push(i);
            }
            lineNumbers.textContent = numbers.join("\n");
            lineNumbers.scrollTop = codeInput.scrollTop;
        }

        if (editorMetrics) {
            const lineLabel = lines === 1 ? "1 line" : `${lines} lines`;
            const charLabel = text.length === 1 ? "1 char" : `${text.length} chars`;
            editorMetrics.textContent = `${lineLabel} · ${charLabel}`;
        }

        updateCursorPosition();
    }

    if (codeInput) {
        updateEditorState();

        codeInput.addEventListener("input", () => {
            presetButtons.forEach((btn) => btn.classList.remove("active"));
            updateEditorState();
        });
        codeInput.addEventListener("click", updateCursorPosition);
        codeInput.addEventListener("keyup", updateCursorPosition);
        codeInput.addEventListener("focus", updateCursorPosition);
        codeInput.addEventListener("scroll", () => {
            if (lineNumbers) {
                lineNumbers.scrollTop = codeInput.scrollTop;
            }
        });

        codeInput.addEventListener("keydown", (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                if (analyzerForm && typeof analyzerForm.requestSubmit === "function") {
                    analyzerForm.requestSubmit();
                } else if (analyzerForm) {
                    analyzerForm.submit();
                }
                return;
            }
            if (event.key === "Tab") {
                event.preventDefault();
                const start = codeInput.selectionStart;
                const end = codeInput.selectionEnd;
                const value = codeInput.value;
                codeInput.value = value.substring(0, start) + "    " + value.substring(end);
                codeInput.selectionStart = codeInput.selectionEnd = start + 4;
                updateEditorState();
            }
        });
    }

    const presetButtons = Array.from(document.querySelectorAll(".preset-pill[data-preset]"));

    function loadSnippet(snippetKey) {
        if (!codeInput || !PRESET_SNIPPETS[snippetKey]) return;
        codeInput.value = PRESET_SNIPPETS[snippetKey];
        updateEditorState();
        codeInput.focus();
        presetButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.preset === snippetKey);
        });
    }

    presetButtons.forEach((btn) => {
        btn.addEventListener("click", () => loadSnippet(btn.dataset.preset));
    });

    if (loadSampleBtn && codeInput) {
        loadSampleBtn.addEventListener("click", () => loadSnippet("basic"));
    }

    if (clearCodeBtn && codeInput) {
        clearCodeBtn.addEventListener("click", () => {
            codeInput.value = "";
            presetButtons.forEach((btn) => btn.classList.remove("active"));
            updateEditorState();
            codeInput.focus();
        });
    }

    function resetAnalyzeLoadingState() {
        if (analyzeBtn) {
            analyzeBtn.classList.remove("is-loading");
        }
        if (analyzeBtnLabel) {
            analyzeBtnLabel.textContent = "Analyze Code";
        }
        if (editorLoadingOverlay) {
            editorLoadingOverlay.classList.remove("active");
        }
    }

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            resetAnalyzeLoadingState();
        }
    });

    if (analyzerForm && analyzeBtn) {
        analyzerForm.addEventListener("submit", () => {
            if (codeInput && !codeInput.value.trim()) {
                return;
            }
            analyzeBtn.classList.add("is-loading");
            if (analyzeBtnLabel) {
                analyzeBtnLabel.textContent = "Analyzing...";
            }
            if (editorLoadingOverlay) {
                editorLoadingOverlay.classList.add("active");
            }
        });
    }

    // ----------------------------------------------------------------------
    // 3. Token Search & Type Filter
    // ----------------------------------------------------------------------
    const tokenSearch = document.getElementById("tokenSearch");
    const tokenTypeFilter = document.getElementById("tokenTypeFilter");
    const tokenMatchCounter = document.getElementById("tokenMatchCounter");
    const noFilterMatchRow = document.getElementById("noFilterMatchRow");
    const tokenRows = Array.from(document.querySelectorAll(".token-row"));

    const LITERAL_TYPES = new Set([
        "Integer Literal",
        "Float Literal",
        "String Literal",
        "Character Literal"
    ]);

    function applyTokenFilters() {
        if (tokenRows.length === 0) return;

        const query = tokenSearch ? tokenSearch.value.trim().toLowerCase() : "";
        const selectedType = tokenTypeFilter ? tokenTypeFilter.value : "all";
        let visibleCount = 0;

        tokenRows.forEach((row) => {
            const val = row.dataset.tokenValue || "";
            const type = row.dataset.tokenType || "";
            const line = row.dataset.tokenLine || "";

            const matchesType =
                selectedType === "all" ||
                (selectedType === "Literals" ? LITERAL_TYPES.has(type) : type === selectedType);
            const matchesQuery =
                query === "" ||
                val.includes(query) ||
                type.toLowerCase().includes(query) ||
                `line ${line}`.includes(query) ||
                `ln ${line}`.includes(query) ||
                line === query;

            const isVisible = matchesType && matchesQuery;
            row.style.display = isVisible ? "" : "none";
            if (isVisible) visibleCount++;
        });

        if (tokenMatchCounter) {
            tokenMatchCounter.textContent = `Showing ${visibleCount} of ${tokenRows.length}`;
        }
        if (noFilterMatchRow) {
            noFilterMatchRow.style.display = visibleCount === 0 ? "" : "none";
        }
    }

    if (tokenSearch) {
        tokenSearch.addEventListener("input", applyTokenFilters);
    }

    if (tokenTypeFilter) {
        tokenTypeFilter.addEventListener("change", applyTokenFilters);
    }

    // Quick-filter clicks from Token Stream Composition bar
    document.querySelectorAll("[data-quick-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (!tokenTypeFilter) return;
            const targetType = btn.dataset.quickFilter || "all";
            tokenTypeFilter.value = tokenTypeFilter.value === targetType ? "all" : targetType;
            applyTokenFilters();
            const resultsSection = document.getElementById("results");
            if (resultsSection) {
                resultsSection.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start"
                });
            }
        });
    });

    // ----------------------------------------------------------------------
    // 4. Jump to Line in Editor & Export CSV
    // ----------------------------------------------------------------------
    function jumpToEditorLine(lineNumber) {
        if (!codeInput || !Number.isFinite(lineNumber) || lineNumber < 1) return;
        const lines = codeInput.value.split("\n");
        const clampedLine = Math.min(lineNumber, lines.length);

        let startOffset = 0;
        for (let i = 0; i < clampedLine - 1; i++) {
            startOffset += lines[i].length + 1;
        }
        const endOffset = startOffset + (lines[clampedLine - 1] ? lines[clampedLine - 1].length : 0);

        const analyzerSection = document.getElementById("analyzer");
        if (analyzerSection) {
            analyzerSection.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });
        }

        try {
            codeInput.focus({ preventScroll: true });
        } catch (_err) {
            codeInput.focus();
        }
        codeInput.setSelectionRange(startOffset, endOffset);
        updateCursorPosition();

        const lineHeight = parseFloat(getComputedStyle(codeInput).lineHeight) || 23;
        const targetScroll = Math.max(0, (clampedLine - 3) * lineHeight);
        codeInput.scrollTop = targetScroll;
        if (lineNumbers) {
            lineNumbers.scrollTop = targetScroll;
        }
    }

    document.querySelectorAll("[data-jump-line]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const lineNum = parseInt(btn.dataset.jumpLine, 10);
            jumpToEditorLine(lineNum);
        });
    });

    const exportCsvBtn = document.getElementById("exportCsvBtn");
    if (exportCsvBtn && tokenRows.length > 0) {
        exportCsvBtn.addEventListener("click", () => {
            const escapeCsv = (cell) => `"${String(cell).replace(/"/g, '""')}"`;
            const csvLines = ["Sr,Token Value,Token Type,Line"];
            tokenRows.forEach((row, index) => {
                const codeEl = row.querySelector(".token-code");
                const rawVal = codeEl ? codeEl.textContent : (row.dataset.tokenValue || "");
                const type = row.dataset.tokenType || "";
                const line = row.dataset.tokenLine || "";
                csvLines.push([index + 1, escapeCsv(rawVal), escapeCsv(type), line].join(","));
            });

            const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "lexiscan-tokens.csv";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        });
    }

    // ----------------------------------------------------------------------
    // 5. Stat Counter Micro-Animation & Auto-Scroll to Results
    // ----------------------------------------------------------------------
    if (!prefersReducedMotion) {
        document.querySelectorAll(".stat-value").forEach((el) => {
            const target = parseInt(el.textContent.trim(), 10);
            if (!Number.isFinite(target) || target <= 0) return;

            const duration = 380;
            const startTime = performance.now();
            el.textContent = "0";

            function step(now) {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = String(Math.round(target * eased));
                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                    el.textContent = String(target);
                }
            }
            requestAnimationFrame(step);
        });
    }

    const resultTargetId = document.body.dataset.resultTarget;
    if (resultTargetId) {
        const targetSection = document.getElementById(resultTargetId);
        if (targetSection) {
            targetSection.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });
        }
    }
});
