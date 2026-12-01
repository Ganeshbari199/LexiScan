/* ==========================================================================
   LexiScan — Frontend Workspace & Interactive Learning Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReducedMotion) {
        document.documentElement.classList.add("js-ready");
    }

    // ----------------------------------------------------------------------
    // 1. Light / Dark Mode Toggle
    // ----------------------------------------------------------------------
    const themeToggleBtn = document.getElementById("themeToggleBtn");

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        try {
            localStorage.setItem("lexiscan-theme", theme);
        } catch (_err) {}

        if (themeToggleBtn) {
            const isLight = theme === "light";
            themeToggleBtn.setAttribute("aria-pressed", String(isLight));
            themeToggleBtn.setAttribute(
                "aria-label",
                isLight ? "Switch to dark mode" : "Switch to light mode"
            );
        }
    }

    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(currentTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", () => {
            const active = document.documentElement.getAttribute("data-theme") || "dark";
            applyTheme(active === "dark" ? "light" : "dark");
        });
    }

    // ----------------------------------------------------------------------
    // 2. Responsive Top Navbar & Active Section Tracking
    // ----------------------------------------------------------------------
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    const desktopNavLinks = Array.from(document.querySelectorAll(".navbar-nav .nav-link[data-nav]"));
    const mobileNavLinks = Array.from(document.querySelectorAll(".mobile-drawer-nav .mobile-nav-link[data-nav]"));
    const allNavLinks = [...desktopNavLinks, ...mobileNavLinks];

    function setDrawerOpen(isOpen) {
        if (!mobileMenuBtn || !mobileDrawer) return;
        mobileDrawer.hidden = !isOpen;
        mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    }

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener("click", () => {
            setDrawerOpen(mobileDrawer.hidden);
        });
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobileDrawer && !mobileDrawer.hidden) {
            setDrawerOpen(false);
            if (mobileMenuBtn) mobileMenuBtn.focus();
        }
    });

    function setActiveNav(navId) {
        allNavLinks.forEach((link) => {
            const isMatch = link.dataset.nav === navId;
            link.classList.toggle("active", isMatch);
            if (isMatch) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    let navLockUntil = 0;

    allNavLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navLockUntil = Date.now() + 650;
            setActiveNav(link.dataset.nav);
            setDrawerOpen(false);
        });
    });

    const observedSections = ["dashboard", "analyzer", "learn", "practice", "history", "about"]
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    if ("IntersectionObserver" in window && observedSections.length > 0) {
        const navObserver = new IntersectionObserver(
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
                rootMargin: "-18% 0px -45% 0px",
                threshold: [0.05, 0.25, 0.5]
            }
        );

        observedSections.forEach((section) => navObserver.observe(section));
    }

    // ----------------------------------------------------------------------
    // 3. Subtle Scroll Reveal & Animated Metric Counters
    // ----------------------------------------------------------------------
    const revealEls = Array.from(document.querySelectorAll(".reveal-on-scroll"));

    if (!prefersReducedMotion && "IntersectionObserver" in window && revealEls.length > 0) {
        const revealObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08 }
        );
        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    if (!prefersReducedMotion) {
        document.querySelectorAll(".metric-value[data-count]").forEach((el) => {
            const target = parseInt(el.dataset.count, 10);
            if (!Number.isFinite(target) || target <= 0) return;

            const duration = 380;
            const startTime = performance.now();
            el.textContent = "0";

            function tick(now) {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = String(Math.round(target * eased));
                if (progress < 1) {
                    requestAnimationFrame(tick);
                } else {
                    el.textContent = String(target);
                }
            }

            requestAnimationFrame(tick);
        });
    }

    // ----------------------------------------------------------------------
    // 4. Confetti Reward Helper
    // ----------------------------------------------------------------------
    const confettiCanvas = document.getElementById("confettiCanvas");

    function launchConfetti() {
        if (prefersReducedMotion || !confettiCanvas) return;
        const ctx = confettiCanvas.getContext("2d");
        if (!ctx) return;

        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;

        const colors = ["#38BDF8", "#8B5CF6", "#34D399", "#FBBF24", "#F472B6"];
        const pieces = Array.from({ length: 75 }, () => ({
            x: Math.random() * confettiCanvas.width,
            y: -20 - Math.random() * 140,
            w: 6 + Math.random() * 6,
            h: 4 + Math.random() * 6,
            vx: (Math.random() - 0.5) * 4,
            vy: 2.5 + Math.random() * 4,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.16,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));

        const start = performance.now();
        function frame(now) {
            const elapsed = now - start;
            ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

            pieces.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.rot += p.vr;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = Math.max(0, 1 - elapsed / 2400);
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });

            if (elapsed < 2400) {
                requestAnimationFrame(frame);
            } else {
                ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            }
        }
        requestAnimationFrame(frame);
    }

    // ----------------------------------------------------------------------
    // 5. Learning Progress Tracker, XP & Badges
    // ----------------------------------------------------------------------
    const PROGRESS_KEY = "lexiscan-learning-progress";
    const navXpValue = document.getElementById("navXpValue");
    const progressPercentLabel = document.getElementById("progressPercentLabel");
    const lessonProgressFill = document.getElementById("lessonProgressFill");
    const lessonProgressBarWrap = document.getElementById("lessonProgressBarWrap");
    const markLessonReadBtn = document.getElementById("markLessonReadBtn");
    const badgeFirstScan = document.getElementById("badgeFirstScan");
    const badgeCardPro = document.getElementById("badgeCardPro");
    const badgeLexMaster = document.getElementById("badgeLexMaster");

    const MILESTONE_XP = {
        lesson: 25,
        analyzer: 25,
        flashcards: 25,
        quiz: 50
    };

    function loadProgressState() {
        try {
            const raw = localStorage.getItem(PROGRESS_KEY);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (_err) {}
        return { lesson: false, analyzer: false, flashcards: false, quiz: false, celebrated: false };
    }

    let progressState = loadProgressState();

    function saveProgressState() {
        try {
            localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressState));
        } catch (_err) {}
    }

    function renderProgress() {
        const keys = ["lesson", "analyzer", "flashcards", "quiz"];
        const doneCount = keys.filter((k) => Boolean(progressState[k])).length;
        const pct = Math.round((doneCount / keys.length) * 100);
        const xp = keys.reduce((sum, k) => sum + (progressState[k] ? MILESTONE_XP[k] : 0), 0);

        if (navXpValue) navXpValue.textContent = String(xp);
        if (progressPercentLabel) progressPercentLabel.textContent = `${pct}%`;
        if (lessonProgressFill) lessonProgressFill.style.width = `${pct}%`;
        if (lessonProgressBarWrap) lessonProgressBarWrap.setAttribute("aria-valuenow", String(pct));

        keys.forEach((k) => {
            const item = document.querySelector(`.milestone-item[data-milestone="${k}"]`);
            if (item) {
                item.classList.toggle("completed", Boolean(progressState[k]));
            }
        });

        if (badgeFirstScan) badgeFirstScan.classList.toggle("unlocked", Boolean(progressState.analyzer));
        if (badgeCardPro) badgeCardPro.classList.toggle("unlocked", Boolean(progressState.flashcards));
        if (badgeLexMaster) badgeLexMaster.classList.toggle("unlocked", Boolean(progressState.quiz));

        if (markLessonReadBtn && progressState.lesson) {
            const labelSpan = markLessonReadBtn.querySelector("span");
            if (labelSpan) {
                labelSpan.textContent = "Lesson Completed (+25 XP)";
            } else {
                markLessonReadBtn.textContent = "Lesson Completed (+25 XP)";
            }
            markLessonReadBtn.setAttribute("aria-pressed", "true");
            markLessonReadBtn.disabled = true;
        }
    }

    function completeMilestone(key, triggerCelebration = false) {
        const wasDone = Boolean(progressState[key]);
        progressState[key] = true;
        saveProgressState();
        renderProgress();

        const allDone =
            progressState.lesson &&
            progressState.analyzer &&
            progressState.flashcards &&
            progressState.quiz;

        if ((!wasDone && triggerCelebration) || (allDone && !progressState.celebrated)) {
            if (allDone) {
                progressState.celebrated = true;
                saveProgressState();
            }
            launchConfetti();
        }
    }

    if (document.body.dataset.hasAnalyzed === "true" && !progressState.analyzer) {
        progressState.analyzer = true;
        saveProgressState();
    }

    renderProgress();

    if (markLessonReadBtn) {
        markLessonReadBtn.addEventListener("click", () => {
            completeMilestone("lesson", false);
        });
    }

    // ----------------------------------------------------------------------
    // 6. Results Tabs (Token Stream / Symbol Table)
    // ----------------------------------------------------------------------
    const tabButtons = Array.from(document.querySelectorAll(".tab-btn[data-tab-target]"));
    const panelTokens = document.getElementById("panelTokens");
    const panelSymbols = document.getElementById("panelSymbols");

    function activateTab(target) {
        tabButtons.forEach((btn) => {
            const isActive = btn.dataset.tabTarget === target;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", String(isActive));
        });

        if (panelTokens) panelTokens.hidden = target !== "tokens";
        if (panelSymbols) panelSymbols.hidden = target !== "symbols";
    }

    tabButtons.forEach((btn, idx) => {
        btn.addEventListener("click", () => activateTab(btn.dataset.tabTarget));
        btn.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const nextIdx =
                event.key === "ArrowRight"
                    ? (idx + 1) % tabButtons.length
                    : (idx - 1 + tabButtons.length) % tabButtons.length;
            tabButtons[nextIdx].focus();
            activateTab(tabButtons[nextIdx].dataset.tabTarget);
        });
    });

    if (window.location.hash === "#symbol-table") {
        activateTab("symbols");
    }

    // ----------------------------------------------------------------------
    // 7. Code Editor: Line Numbers, Cursor Metrics, Presets & Validation
    // ----------------------------------------------------------------------
    const codeInput = document.getElementById("codeInput");
    const lineNumbers = document.getElementById("lineNumbers");
    const editorMetrics = document.getElementById("editorMetrics");
    const cursorPosition = document.getElementById("cursorPosition");
    const loadSampleBtn = document.getElementById("loadSampleBtn");
    const heroSampleBtn = document.getElementById("heroSampleBtn");
    const clearCodeBtn = document.getElementById("clearCodeBtn");
    const copyCodeBtn = document.getElementById("copyCodeBtn");
    const copyCodeLabel = document.getElementById("copyCodeLabel");
    const analyzerForm = document.getElementById("analyzerForm");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const analyzeBtnLabel = document.getElementById("analyzeBtnLabel");
    const editorLoadingOverlay = document.getElementById("editorLoadingOverlay");
    const editorValidationAlert = document.getElementById("editorValidationAlert");
    const presetButtons = Array.from(document.querySelectorAll(".preset-chip[data-preset]"));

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
        errors: `/* Try It Yourself: Remove '@' and '$' to clear lexical errors! */
int main() {
    int validValue = 42;
    int badSymbol = 10 @ 2;
    float currency = 99.5 $ 1;
    return validValue;
}`
    };

    function hideValidationAlert() {
        if (editorValidationAlert) editorValidationAlert.hidden = true;
    }

    let activeLineNum = 1;
    let gutterLineCount = 0;

    function syncActiveGutterLine(lineNum) {
        if (!lineNumbers) return;
        const prev = lineNumbers.querySelector(".gutter-line.is-active");
        if (prev) prev.classList.remove("is-active");
        const next = lineNumbers.children[lineNum - 1];
        if (next) next.classList.add("is-active");
    }

    function updateCursorPosition() {
        if (!codeInput || !cursorPosition) return;
        const pos = codeInput.selectionStart || 0;
        const before = codeInput.value.slice(0, pos);
        const linesBefore = before.split("\n");
        const ln = linesBefore.length;
        const col = linesBefore[linesBefore.length - 1].length + 1;
        activeLineNum = ln;
        cursorPosition.textContent = `Ln ${ln}, Col ${col}`;
        syncActiveGutterLine(ln);
    }

    function updateEditorState() {
        if (!codeInput) return;

        const text = codeInput.value;
        const lines = text.length > 0 ? text.split("\n").length : 1;

        if (lineNumbers) {
            if (lines !== gutterLineCount) {
                const frag = document.createDocumentFragment();
                for (let i = 1; i <= lines; i++) {
                    const span = document.createElement("span");
                    span.className = "gutter-line";
                    span.textContent = String(i);
                    frag.appendChild(span);
                }
                lineNumbers.replaceChildren(frag);
                gutterLineCount = lines;
            }
            lineNumbers.scrollTop = codeInput.scrollTop;
        }

        if (editorMetrics) {
            const lineLabel = lines === 1 ? "1 line" : `${lines} lines`;
            const charLabel = text.length === 1 ? "1 char" : `${text.length} chars`;
            editorMetrics.textContent = `${lineLabel} · ${charLabel}`;
        }

        updateCursorPosition();
    }

    function loadSnippet(snippetKey, scrollToEditor = false) {
        if (!codeInput || !PRESET_SNIPPETS[snippetKey]) return;
        codeInput.value = PRESET_SNIPPETS[snippetKey];
        hideValidationAlert();
        updateEditorState();

        presetButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.preset === snippetKey);
        });

        if (scrollToEditor) {
            const analyzerSection = document.getElementById("analyzer");
            if (analyzerSection) {
                analyzerSection.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start"
                });
            }
        }

        try {
            codeInput.focus({ preventScroll: scrollToEditor });
        } catch (_err) {
            codeInput.focus();
        }
    }

    if (codeInput) {
        updateEditorState();

        codeInput.addEventListener("input", () => {
            hideValidationAlert();
            presetButtons.forEach((btn) => btn.classList.remove("active"));
            updateEditorState();
        });

        codeInput.addEventListener("click", updateCursorPosition);
        codeInput.addEventListener("keyup", updateCursorPosition);
        codeInput.addEventListener("focus", updateCursorPosition);
        codeInput.addEventListener("scroll", () => {
            if (lineNumbers) lineNumbers.scrollTop = codeInput.scrollTop;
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

            if (event.key === "Escape") {
                codeInput.blur();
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

    presetButtons.forEach((btn) => {
        btn.addEventListener("click", () => loadSnippet(btn.dataset.preset));
    });

    if (loadSampleBtn) loadSampleBtn.addEventListener("click", () => loadSnippet("basic"));
    if (heroSampleBtn) heroSampleBtn.addEventListener("click", () => loadSnippet("basic", true));

    if (clearCodeBtn && codeInput) {
        clearCodeBtn.addEventListener("click", () => {
            codeInput.value = "";
            hideValidationAlert();
            presetButtons.forEach((btn) => btn.classList.remove("active"));
            updateEditorState();
            codeInput.focus();
        });
    }

    if (copyCodeBtn && codeInput) {
        copyCodeBtn.addEventListener("click", async () => {
            const text = codeInput.value;
            if (!text.trim()) {
                codeInput.focus();
                return;
            }
            let copied = false;
            if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                try {
                    await navigator.clipboard.writeText(text);
                    copied = true;
                } catch (_err) {
                    copied = false;
                }
            }
            if (!copied) {
                codeInput.select();
                copied = document.execCommand("copy");
            }
            if (copied) {
                copyCodeBtn.classList.add("is-copied");
                if (copyCodeLabel) copyCodeLabel.textContent = "Copied!";
                setTimeout(() => {
                    copyCodeBtn.classList.remove("is-copied");
                    if (copyCodeLabel) copyCodeLabel.textContent = "Copy";
                }, 1600);
            }
        });
    }

    function resetAnalyzeLoadingState() {
        if (analyzeBtn) {
            analyzeBtn.classList.remove("is-loading");
            analyzeBtn.disabled = false;
        }
        if (analyzeBtnLabel) analyzeBtnLabel.textContent = "Analyze Code";
        if (editorLoadingOverlay) editorLoadingOverlay.classList.remove("active");
    }

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) resetAnalyzeLoadingState();
    });

    if (analyzerForm && analyzeBtn) {
        analyzerForm.addEventListener("submit", (event) => {
            if (codeInput && !codeInput.value.trim()) {
                event.preventDefault();
                if (editorValidationAlert) editorValidationAlert.hidden = false;
                codeInput.focus();
                return;
            }

            hideValidationAlert();
            analyzeBtn.classList.add("is-loading");
            analyzeBtn.disabled = true;
            if (analyzeBtnLabel) analyzeBtnLabel.textContent = "Analyzing...";
            if (editorLoadingOverlay) editorLoadingOverlay.classList.add("active");
        });
    }

    // ----------------------------------------------------------------------
    // 8. Token Search, Category Filter, Line Jump & CSV Export
    // ----------------------------------------------------------------------
    const tokenSearch = document.getElementById("tokenSearch");
    const tokenTypeFilter = document.getElementById("tokenTypeFilter");
    const tokenMatchCounter = document.getElementById("tokenMatchCounter");
    const noFilterMatchRow = document.getElementById("noFilterMatchRow");
    const resetFiltersBtn = document.getElementById("resetFiltersBtn");
    const tokenRows = Array.from(document.querySelectorAll(".token-row"));
    const legendButtons = Array.from(document.querySelectorAll(".legend-item[data-quick-filter]"));

    const LITERAL_TYPES = new Set([
        "Integer Literal",
        "Float Literal",
        "String Literal",
        "Character Literal"
    ]);

    function syncQuickFilterState(selectedType) {
        legendButtons.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.quickFilter === selectedType);
        });
    }

    function applyTokenFilters() {
        if (tokenRows.length === 0) return;

        const query = tokenSearch ? tokenSearch.value.trim().toLowerCase() : "";
        const selectedType = tokenTypeFilter ? tokenTypeFilter.value : "all";
        let visibleCount = 0;

        syncQuickFilterState(selectedType);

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
            row.hidden = !isVisible;
            if (isVisible) visibleCount++;
        });

        if (tokenMatchCounter) tokenMatchCounter.textContent = `${visibleCount} / ${tokenRows.length}`;
        if (noFilterMatchRow) noFilterMatchRow.hidden = visibleCount !== 0;
    }

    if (tokenSearch) tokenSearch.addEventListener("input", applyTokenFilters);
    if (tokenTypeFilter) tokenTypeFilter.addEventListener("change", applyTokenFilters);

    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener("click", () => {
            if (tokenSearch) tokenSearch.value = "";
            if (tokenTypeFilter) tokenTypeFilter.value = "all";
            applyTokenFilters();
            if (tokenSearch) tokenSearch.focus();
        });
    }

    document.querySelectorAll("[data-quick-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (!tokenTypeFilter) return;
            activateTab("tokens");
            const targetType = btn.dataset.quickFilter || "all";
            tokenTypeFilter.value = tokenTypeFilter.value === targetType ? "all" : targetType;
            applyTokenFilters();
        });
    });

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
        if (analyzerSection && window.innerWidth < 1120) {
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
            const targetGutter = lineNumbers.children[clampedLine - 1];
            if (targetGutter) {
                targetGutter.classList.add("is-highlighted");
                setTimeout(() => targetGutter.classList.remove("is-highlighted"), 1200);
            }
        }
    }

    document.querySelectorAll("[data-jump-line]").forEach((btn) => {
        btn.addEventListener("click", () => {
            jumpToEditorLine(parseInt(btn.dataset.jumpLine, 10));
        });
    });

    const exportCsvBtn = document.getElementById("exportCsvBtn");
    if (exportCsvBtn && tokenRows.length > 0) {
        exportCsvBtn.addEventListener("click", () => {
            const escapeCsv = (cell) => `"${String(cell).replace(/"/g, '""')}"`;
            const csvLines = ["Sr,Token Value,Token Type,Line"];
            tokenRows.forEach((row, index) => {
                const codeEl = row.querySelector(".lexeme-code");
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

            const labelSpan = exportCsvBtn.querySelector("span");
            if (labelSpan) {
                labelSpan.textContent = "Exported!";
                setTimeout(() => {
                    labelSpan.textContent = "Export CSV";
                }, 1500);
            }
        });
    }

    // ----------------------------------------------------------------------
    // 9. Interactive Flashcards
    // ----------------------------------------------------------------------
    const FLASHCARDS = [
        {
            category: "Keyword",
            front: "What is a Keyword in C?",
            back: "A reserved word with a fixed meaning in C (such as int, while, struct, or return) that cannot be used as a variable name."
        },
        {
            category: "Identifier",
            front: "Which pattern matches valid C Identifiers?",
            back: "[A-Za-z_][A-Za-z0-9_]* — starts with a letter or underscore, followed by letters, digits, or underscores."
        },
        {
            category: "Rule Precedence",
            front: "Why do Float rules run before Integer rules?",
            back: "So numbers like 12.75 match as a single Float Literal instead of splitting into Integer 12, dot '.', and Integer 75."
        },
        {
            category: "Operators",
            front: "How are '==' and '=' told apart by the scanner?",
            back: "Compound operators (==, !=, <=, >=, ++, &&) are listed first in TOKEN_RULES so longest matches win before single operators."
        },
        {
            category: "Comments & Whitespace",
            front: "What happens to whitespace vs comments in LexiScan?",
            back: "Whitespace updates the line counter and is skipped, while comments (// and /* */) are emitted as Comment tokens and also update line counts."
        },
        {
            category: "Lexical Errors",
            front: "When does LexiScan report a lexical error?",
            back: "Whenever a character like '@' or '$' outside a string or comment matches none of the ordered TOKEN_RULES."
        }
    ];

    const flashcardBtn = document.getElementById("flashcardBtn");
    const flashcardCounter = document.getElementById("flashcardCounter");
    const fcCategory = document.getElementById("fcCategory");
    const fcFrontText = document.getElementById("fcFrontText");
    const fcBackText = document.getElementById("fcBackText");
    const fcPrevBtn = document.getElementById("fcPrevBtn");
    const fcNextBtn = document.getElementById("fcNextBtn");
    const fcReviewedLabel = document.getElementById("fcReviewedLabel");

    let fcIndex = 0;
    const reviewedCards = new Set();

    function renderFlashcard() {
        const card = FLASHCARDS[fcIndex];
        if (!card) return;
        if (flashcardBtn) flashcardBtn.classList.remove("is-flipped");
        if (flashcardCounter) flashcardCounter.textContent = `Card ${fcIndex + 1} / ${FLASHCARDS.length}`;
        if (fcCategory) fcCategory.textContent = card.category;
        if (fcFrontText) fcFrontText.textContent = card.front;
        if (fcBackText) fcBackText.textContent = card.back;
        if (fcReviewedLabel) {
            fcReviewedLabel.textContent = `${reviewedCards.size} of ${FLASHCARDS.length} reviewed`;
        }
    }

    if (flashcardBtn) {
        renderFlashcard();
        flashcardBtn.addEventListener("click", () => {
            flashcardBtn.classList.toggle("is-flipped");
            reviewedCards.add(fcIndex);
            if (fcReviewedLabel) {
                fcReviewedLabel.textContent = `${reviewedCards.size} of ${FLASHCARDS.length} reviewed`;
            }
            if (reviewedCards.size >= 3 && !progressState.flashcards) {
                completeMilestone("flashcards", false);
            }
        });
    }

    if (fcPrevBtn) {
        fcPrevBtn.addEventListener("click", () => {
            fcIndex = (fcIndex - 1 + FLASHCARDS.length) % FLASHCARDS.length;
            renderFlashcard();
        });
    }

    if (fcNextBtn) {
        fcNextBtn.addEventListener("click", () => {
            fcIndex = (fcIndex + 1) % FLASHCARDS.length;
            renderFlashcard();
        });
    }

    // ----------------------------------------------------------------------
    // 10. Quick Check Mini Quiz with Instant Feedback
    // ----------------------------------------------------------------------
    const QUIZ_QUESTIONS = [
        {
            prompt: "In C lexical analysis, how is the lexeme 'int1' classified?",
            options: ["Keyword", "Identifier", "Integer Literal", "Lexical Error"],
            answerIndex: 1,
            explanation: "'int1' matches [A-Za-z_][A-Za-z0-9_]* as one full word and is not in the reserved KEYWORDS set, so it is an Identifier."
        },
        {
            prompt: "Which token rule must be checked BEFORE the Integer rule?",
            options: ["Separator", "Float Literal", "Whitespace", "Identifier"],
            answerIndex: 1,
            explanation: "Float Literal must come before Integer so decimal values like 3.14 aren't cut off at '3'."
        },
        {
            prompt: "In 'count += 1;', how many Operator tokens are produced?",
            options: ["1 operator (+=)", "2 operators (+ and =)", "3 operators", "0 operators"],
            answerIndex: 0,
            explanation: "Compound operator '+=' is listed before '+' and '=' in TOKEN_RULES, so it matches as 1 Operator token."
        },
        {
            prompt: "What does LexiScan do when it sees '@' outside a string or comment?",
            options: [
                "Classifies it as an Identifier",
                "Silently ignores it",
                "Records a lexical error with its line number",
                "Converts it into a Separator"
            ],
            answerIndex: 2,
            explanation: "Characters that match no rule are added to the errors list with their exact line number."
        }
    ];

    const quizQuestionCounter = document.getElementById("quizQuestionCounter");
    const quizProgressFill = document.getElementById("quizProgressFill");
    const quizScoreChip = document.getElementById("quizScoreChip");
    const quizQuestionText = document.getElementById("quizQuestionText");
    const quizOptions = document.getElementById("quizOptions");
    const quizFeedback = document.getElementById("quizFeedback");
    const quizNextBtn = document.getElementById("quizNextBtn");
    const quizResetBtn = document.getElementById("quizResetBtn");
    const OPTION_KEYS = ["A", "B", "C", "D"];

    let qIndex = 0;
    let quizScore = 0;
    let qAnswered = false;

    function renderQuizQuestion() {
        if (!quizQuestionText || !quizOptions) return;

        if (qIndex >= QUIZ_QUESTIONS.length) {
            const passed = quizScore >= 3;
            if (quizProgressFill) quizProgressFill.style.width = "100%";
            if (quizQuestionCounter) quizQuestionCounter.textContent = "Quiz Complete";
            quizQuestionText.textContent = `You scored ${quizScore} out of ${QUIZ_QUESTIONS.length}!`;
            quizOptions.innerHTML = "";
            if (quizNextBtn) quizNextBtn.hidden = true;
            if (quizFeedback) {
                quizFeedback.hidden = false;
                quizFeedback.className = `quiz-feedback ${passed ? "is-correct" : "is-wrong"}`;
                quizFeedback.textContent = passed
                    ? "Great job! You unlocked the Lexer Master badge (+50 XP)."
                    : "Review the 4-step guide and click Restart Quiz to score 3/4 or higher.";
            }
            if (passed) {
                completeMilestone("quiz", true);
            }
            return;
        }

        const q = QUIZ_QUESTIONS[qIndex];
        qAnswered = false;

        if (quizProgressFill) {
            quizProgressFill.style.width = `${Math.round(((qIndex + 1) / QUIZ_QUESTIONS.length) * 100)}%`;
        }
        if (quizQuestionCounter) {
            quizQuestionCounter.textContent = `Question ${qIndex + 1} of ${QUIZ_QUESTIONS.length}`;
        }
        if (quizScoreChip) {
            quizScoreChip.textContent = `Score: ${quizScore} / ${QUIZ_QUESTIONS.length}`;
        }
        quizQuestionText.textContent = q.prompt;
        if (quizFeedback) {
            quizFeedback.hidden = true;
            quizFeedback.className = "quiz-feedback";
        }
        if (quizNextBtn) {
            quizNextBtn.hidden = true;
            quizNextBtn.textContent =
                qIndex === QUIZ_QUESTIONS.length - 1 ? "Finish Quiz" : "Next Question";
        }

        quizOptions.innerHTML = "";
        q.options.forEach((optText, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "quiz-option";

            const keyBadge = document.createElement("span");
            keyBadge.className = "quiz-option-key";
            keyBadge.textContent = OPTION_KEYS[idx] || String(idx + 1);

            const textSpan = document.createElement("span");
            textSpan.textContent = optText;

            btn.appendChild(keyBadge);
            btn.appendChild(textSpan);
            btn.addEventListener("click", () => handleQuizChoice(idx, btn));
            quizOptions.appendChild(btn);
        });
    }

    function handleQuizChoice(selectedIdx, selectedBtn) {
        if (qAnswered) return;
        qAnswered = true;

        const q = QUIZ_QUESTIONS[qIndex];
        const isCorrect = selectedIdx === q.answerIndex;
        if (isCorrect) quizScore++;

        const allOptionBtns = Array.from(quizOptions.querySelectorAll(".quiz-option"));
        allOptionBtns.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === q.answerIndex) {
                btn.classList.add("is-correct");
            } else if (btn === selectedBtn && !isCorrect) {
                btn.classList.add("is-wrong");
            }
        });

        if (quizScoreChip) {
            quizScoreChip.textContent = `Score: ${quizScore} / ${QUIZ_QUESTIONS.length}`;
        }
        if (quizFeedback) {
            quizFeedback.hidden = false;
            quizFeedback.className = `quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}`;
            quizFeedback.textContent = `${isCorrect ? "Correct: " : "Not quite: "}${q.explanation}`;
        }
        if (quizNextBtn) {
            quizNextBtn.hidden = false;
        }
    }

    if (quizNextBtn) {
        quizNextBtn.addEventListener("click", () => {
            qIndex++;
            renderQuizQuestion();
        });
    }

    if (quizResetBtn) {
        quizResetBtn.addEventListener("click", () => {
            qIndex = 0;
            quizScore = 0;
            renderQuizQuestion();
        });
    }

    if (quizQuestionText) {
        renderQuizQuestion();
    }

    // ----------------------------------------------------------------------
    // 11. Back to Top & Auto-Scroll to Results / Diagnostics After POST
    // ----------------------------------------------------------------------
    const backToTopBtn = document.getElementById("backToTopBtn");
    if (backToTopBtn) {
        const toggleBackToTop = () => {
            backToTopBtn.hidden = window.scrollY < 420;
        };
        window.addEventListener("scroll", toggleBackToTop, { passive: true });
        toggleBackToTop();

        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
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
