
// ==========================================
// PROMPT DOCTOR - MAIN APPLICATION
// ==========================================

// Get HTML elements
const promptInput = document.getElementById("promptInput");
const improvedPrompt = document.getElementById("improvedPrompt");

const analyzeBtn = document.getElementById("analyzeBtn");
const improveBtn = document.getElementById("improveBtn");
const weakBtn = document.getElementById("weakBtn");
const strongBtn = document.getElementById("strongBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");

const qualityScore = document.getElementById("qualityScore");
const scoreLabel = document.getElementById("scoreLabel");
const scoreBar = document.getElementById("scoreBar");

const wordCount = document.getElementById("wordCount");
const tokenCount = document.getElementById("tokenCount");
const inputCount = document.getElementById("inputCount");

const flagCount = document.getElementById("flagCount");
const diagnostics = document.getElementById("diagnostics");
const highlightedPrompt = document.getElementById("highlightedPrompt");

let currentIssues = [];
let debounceTimer;


// ==========================================
// COUNT WORDS AND TOKENS
// ==========================================

function updateCounts() {

    const text = promptInput.value.trim();

    const words = text
        ? text.split(/\s+/).length
        : 0;

    const characters = promptInput.value.length;

    // Rough estimate, not an exact tokenizer.
    const tokens = text
        ? Math.ceil(words * 1.3)
        : 0;

    wordCount.textContent = words;
    tokenCount.textContent = tokens;

    inputCount.textContent =
        `${words} words | ${characters} characters`;
}


// ==========================================
// QUALITY SCORE
// ==========================================

function calculateScore(issues) {

    let score = 100;

    issues.forEach(issue => {

        if (issue.severity === "high") {
            score -= 18;
        }

        else if (issue.severity === "medium") {
            score -= 12;
        }

        else {
            score -= 6;
        }

    });

    return Math.max(0, score);
}


// ==========================================
// UPDATE SCORE DISPLAY
// ==========================================

function updateScore(score) {

    qualityScore.textContent = score;
    scoreBar.style.width = score + "%";

    scoreBar.className = "progress-bar";

    if (score >= 80) {

        scoreLabel.textContent = "Strong";
        scoreLabel.className = "badge text-bg-success";

    }

    else if (score >= 60) {

        scoreLabel.textContent = "Fair";
        scoreLabel.className = "badge text-bg-warning";

    }

    else {

        scoreLabel.textContent = "Needs Work";
        scoreLabel.className = "badge text-bg-danger";

    }
}


// ==========================================
// DISPLAY DIAGNOSTICS
// ==========================================

function displayDiagnostics(issues) {

    flagCount.textContent =
        `${issues.length} ${issues.length === 1 ? "Issue" : "Issues"}`;

    if (issues.length === 0) {

        diagnostics.innerHTML = `
            <div class="alert alert-success mb-0">
                <strong>Great job!</strong>
                No common prompt problems were detected.
                Your prompt passed all six diagnostic checks.
            </div>
        `;

        return;
    }

    diagnostics.innerHTML = "";

    issues.forEach(issue => {

        const card = document.createElement("div");

        card.className =
            `diagnostic-card severity-${issue.severity}`;

        const severityColor =
            issue.severity === "high"
                ? "danger"
                : issue.severity === "medium"
                    ? "warning"
                    : "info";

        const matchText = issue.matches.length > 0
            ? `<p><strong>Detected:</strong> ${issue.matches.map(m => escapeHTML(m.text)).join(", ")}</p>`
            : "";

        card.innerHTML = `
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                <h6 class="mb-0">${escapeHTML(issue.title)}</h6>
                <span class="badge text-bg-${severityColor}">
                    ${escapeHTML(issue.severity.toUpperCase())}
                </span>
            </div>

            <small class="text-muted">${escapeHTML(issue.category)}</small>

            ${matchText}

            <p class="mt-2">
                <strong>Why it matters:</strong>
                ${escapeHTML(issue.why)}
            </p>

            <div class="suggestion">
                <strong>How to improve:</strong>
                ${escapeHTML(issue.suggestion)}
            </div>
        `;

        diagnostics.appendChild(card);

    });
}


// ==========================================
// SAFELY DISPLAY TEXT
// ==========================================

function escapeHTML(text) {

    return String(text).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


// ==========================================
// HIGHLIGHT PROBLEM WORDS
// ==========================================

function highlightText(text, issues) {

    const ranges = [];

    issues.forEach(issue => {

        issue.matches.forEach(match => {

            let className = "other";

            if (issue.id === "vague") {
                className = "vague";
            }

            if (issue.id === "filler") {
                className = "filler";
            }

            ranges.push({
                start: match.start,
                end: match.end,
                className: className
            });

        });

    });

    // Sort matches by their starting position.
    ranges.sort((a, b) => a.start - b.start);

    let result = "";
    let position = 0;

    ranges.forEach(range => {

        // Skip overlapping highlights.
        if (range.start < position) {
            return;
        }

        result += escapeHTML(text.slice(position, range.start));

        result += `<mark class="${range.className}">`;
        result += escapeHTML(text.slice(range.start, range.end));
        result += "</mark>";

        position = range.end;

    });

    result += escapeHTML(text.slice(position));

    return result;
}


// ==========================================
// MAIN ANALYSIS FUNCTION
// ==========================================

function analyze() {

    const text = promptInput.value.trim();

    updateCounts();

    if (!text) {

        qualityScore.textContent = "--";
        scoreLabel.textContent = "Not analyzed";
        scoreLabel.className = "badge text-bg-secondary";

        scoreBar.style.width = "0%";

        flagCount.textContent = "0 Issues";

        diagnostics.innerHTML = `
            <div class="empty-state text-center py-5">
                <div class="empty-icon">✦</div>
                <h5>Ready to analyze</h5>
                <p class="text-muted mb-0">
                    Enter a prompt to see your results here.
                </p>
            </div>
        `;

        highlightedPrompt.textContent =
            "Your prompt will appear here.";

        currentIssues = [];

        return;
    }

    // Run the diagnostic rules.
    currentIssues = analyzePrompt(text);

    // Calculate the score.
    const score = calculateScore(currentIssues);

    updateScore(score);

    displayDiagnostics(currentIssues);

    highlightedPrompt.innerHTML =
        highlightText(text, currentIssues);

}


// ==========================================
// GENERATE IMPROVED PROMPT
// ==========================================

function generateImprovement() {

    const original = promptInput.value.trim();

    if (!original) {

        alert("Please enter a prompt first.");
        return;

    }

    // Remove common unnecessary filler phrases.
    let cleaned = original
        .replace(
            /\b(I was wondering if|hope you're doing well|just wanted to ask|thank you so much|I would really appreciate it|if you don't mind|could you possibly)\b[,\s]*/gi,
            ""
        )
        .replace(/\s+/g, " ")
        .trim();

    // Remove unnecessary opening words.
    cleaned = cleaned.replace(/^please\s+/i, "");

    const issues = analyzePrompt(cleaned);

    const additions = [];

    const hasFormat = /\b(bullet points?|numbered list|table|paragraphs?|essay|report|outline|json|csv|html|markdown|step[- ]by[- ]step|format|headings?|sections?|word count|sentences?|slides?|checklist|code block)\b/i.test(cleaned);

    const hasContext =
        /\b(act as|you are|your role|role:|expert|specialist|teacher|coach|consultant|professional|context|background|because|for my|for a|working on|project|assignment|company|business|situation|scenario|audience|students|customers|readers|beginners|children|professionals|college|high school|age group)\b/i.test(cleaned);

    const vagueWords = issues.some(issue => issue.id === "vague");

    if (vagueWords) {
        additions.push(
            "Use specific details and measurable requirements instead of vague descriptions."
        );
    }

    if (!hasContext) {
        additions.push(
            "Context: Add relevant background information and identify the intended audience."
        );
    }

    if (!hasFormat) {
        additions.push(
            "Output format: Organize the response into clear sections with helpful headings and bullet points."
        );
    }

    if (issues.some(issue => issue.id === "negative")) {
        additions.push(
            "Instructions: Focus on what the response should include and use positive, clear directions wherever possible."
        );
    }

    if (issues.some(issue => issue.id === "conflict")) {
        additions.push(
            "Priority: Follow one clear set of requirements and resolve any conflicting instructions."
        );
    }

    let result = cleaned;

    if (additions.length > 0) {
        result += "\n\nAdditional instructions:\n";

        additions.forEach((item, index) => {
            result += `${index + 1}. ${item}\n`;
        });
    }

    // Always add a clear final quality requirement.
    result += "\nProvide an accurate, clear, and relevant response.";

    improvedPrompt.value = result;

    improvedPrompt.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ==========================================
// SAMPLE PROMPTS
// ==========================================

const weakPrompt =
    "Hey, please help me write something really good and interesting about football. I want it to be detailed but short. Don't use big words. Thanks so much!";

const strongPrompt =
    "Act as a college football journalist writing for college students and sports fans. Explain how teamwork and leadership affect the success of a college football team. Include three specific examples, use simple language, and organize the response into five numbered bullet points. Keep the answer between 200 and 250 words. Focus on practical examples and explain why each one matters.";

weakBtn.addEventListener("click", function() {

    promptInput.value = weakPrompt;
    analyze();
    improvedPrompt.value = "";

});

strongBtn.addEventListener("click", function() {

    promptInput.value = strongPrompt;
    analyze();
    improvedPrompt.value = "";

});


// ==========================================
// BUTTON EVENT LISTENERS
// ==========================================

analyzeBtn.addEventListener("click", analyze);

improveBtn.addEventListener("click", generateImprovement);

clearBtn.addEventListener("click", function() {

    promptInput.value = "";
    improvedPrompt.value = "";
    analyze();

});


// ==========================================
// REAL-TIME ANALYSIS
// ==========================================

promptInput.addEventListener("input", function() {

    updateCounts();

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(function() {
        analyze();
    }, 350);

});


// ==========================================
// COPY IMPROVED PROMPT
// ==========================================

copyBtn.addEventListener("click", async function() {

    const text = improvedPrompt.value.trim();

    if (!text) {
        alert("Generate an improved prompt first.");
        return;
    }

    try {

        await navigator.clipboard.writeText(text);

        copyBtn.textContent = "Copied!";

        setTimeout(function() {
            copyBtn.textContent = "Copy Improved Prompt";
        }, 1500);

    }

    catch (error) {

        // Fallback for browsers that block clipboard access.
        improvedPrompt.select();

        const copied = document.execCommand("copy");

        if (copied) {
            copyBtn.textContent = "Copied!";
            setTimeout(function() {
                copyBtn.textContent = "Copy Improved Prompt";
            }, 1500);
        } else {
            alert("Copy was blocked. Please select and copy the text manually.");
        }

    }

});


// ==========================================
// INITIAL PAGE SETUP
// ==========================================

analyze();
