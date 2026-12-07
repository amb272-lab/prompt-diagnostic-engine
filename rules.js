
// ==========================================
// PROMPT DOCTOR - DIAGNOSTIC RULES
// ==========================================

// Find all matches for a regular expression.
// Each match includes its location in the prompt.
function findMatches(text, regex) {
    const matches = [];
    const flags = regex.flags.includes("g")
        ? regex.flags
        : regex.flags + "g";

    const searchRegex = new RegExp(regex.source, flags);
    let match;

    while ((match = searchRegex.exec(text)) !== null) {
        matches.push({
            start: match.index,
            end: match.index + match[0].length,
            text: match[0]
        });

        if (match[0].length === 0) {
            searchRegex.lastIndex++;
        }
    }

    return matches;
}


// Analyze a prompt using six diagnostic categories.
function analyzePrompt(prompt) {

    const issues = [];
    const text = prompt.trim();

    if (!text) {
        return issues;
    }

    // RULE 1: VAGUE LANGUAGE

    const vagueMatches = findMatches(
        text,
        /\b(good|great|better|interesting|nice|stuff|things|somehow|really|very|a lot|something|anything)\b/gi
    );

    if (vagueMatches.length > 0) {
        issues.push({
            id: "vague",
            title: "Vague Language",
            category: "Clarity",
            severity: "medium",
            matches: vagueMatches,
            why: "Words like 'good' and 'interesting' do not explain exactly what you want. The AI has to guess what these words mean.",
            suggestion: "Replace vague words with specific details. Explain what makes the result good, interesting, or successful."
        });
    }


    // RULE 2: CONVERSATIONAL FILLER

    const fillerMatches = findMatches(
        text,
        /\b(please|if you don't mind|I was wondering if|hope you're doing well|just wanted to ask|thank you so much|I would really appreciate it|could you possibly)\b/gi
    );

    if (fillerMatches.length > 0) {
        issues.push({
            id: "filler",
            title: "Unnecessary Conversational Filler",
            category: "Efficiency",
            severity: "low",
            matches: fillerMatches,
            why: "Extra conversational phrases can make prompts longer without adding useful instructions or context.",
            suggestion: "Remove unnecessary phrases and state your request directly. Keep polite language if it is part of the intended tone."
        });
    }


    // RULE 3: MISSING OUTPUT FORMAT

    const formatPattern =
        /\b(bullet points?|numbered list|table|paragraphs?|essay|report|outline|json|csv|html|markdown|step[- ]by[- ]step|format|headings?|sections?|word count|sentences?|slides?|checklist|code block)\b/i;

    if (!formatPattern.test(text)) {
        issues.push({
            id: "format",
            title: "Missing Output Format",
            category: "Structure",
            severity: "high",
            matches: [],
            why: "Your prompt does not clearly describe how the AI should organize its answer. This can lead to an answer that is difficult to use.",
            suggestion: "Specify the format you want, such as five bullet points, a three-paragraph essay, or a numbered step-by-step guide."
        });
    }


    // RULE 4: MISSING CONTEXT

    const hasRole = /\b(act as|you are|your role|role:|expert|specialist|teacher|coach|consultant|professional)\b/i.test(text);

    const hasContext = /\b(context|background|because|for my|for a|working on|project|assignment|company|business|situation|scenario)\b/i.test(text);

    const hasAudience = /\b(audience|students|customers|readers|beginners|children|professionals|college|high school|age group)\b/i.test(text);

    if (!hasRole && !hasContext && !hasAudience) {
        issues.push({
            id: "context",
            title: "Missing Context",
            category: "Context",
            severity: "high",
            matches: [],
            why: "The prompt gives the AI little information about the situation, background, or intended audience. This can result in generic answers.",
            suggestion: "Add background information, explain who the answer is for, or assign the AI a specific role."
        });
    }


    // RULE 5: NEGATIVE INSTRUCTIONS

    const negativeMatches = findMatches(
        text,
        /\b(do not|don't|never|avoid|without|shouldn't|must not|can't|cannot)\b/gi
    );

    if (negativeMatches.length > 0) {
        issues.push({
            id: "negative",
            title: "Negative Instructions",
            category: "Instruction Clarity",
            severity: "medium",
            matches: negativeMatches,
            why: "Instructions focused only on what the AI should avoid may leave it unsure about what you actually want.",
            suggestion: "Whenever possible, pair restrictions with positive directions. For example, change 'don't use complicated words' to 'use simple, everyday language.'"
        });
    }


    // RULE 6: CONFLICTING INSTRUCTIONS

    const conflictMatches = [];

    const conflictPatterns = [
        /\b(short|brief|concise)\b[\s\S]{0,50}\b(detailed|comprehensive|in[- ]depth|extensive)\b/gi,
        /\b(detailed|comprehensive|in[- ]depth|extensive)\b[\s\S]{0,50}\b(short|brief|concise)\b/gi,
        /\b(exactly\s+\d+)\b[\s\S]{0,40}\b(at least|minimum of)\s+\d+/gi,
        /\b(at least|minimum of)\s+\d+[\s\S]{0,40}\b(exactly\s+\d+)\b/gi
    ];

    conflictPatterns.forEach(pattern => {
        conflictMatches.push(...findMatches(text, pattern));
    });

    if (conflictMatches.length > 0) {
        issues.push({
            id: "conflict",
            title: "Potentially Conflicting Instructions",
            category: "Consistency",
            severity: "high",
            matches: conflictMatches,
            why: "Some instructions appear to contradict one another. The AI may struggle to decide which requirement is most important.",
            suggestion: "Clarify which instruction takes priority. Choose one length or requirement instead of giving conflicting directions."
        });
    }


    return issues;
}
