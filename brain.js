function calculate(input) {
    const expression = input.match(
        /(?:calculate|what is|how much is)\s+([\d+\-*/().\s%]+)/i
    );

    if (!expression) return null;

    const math = expression[1].trim();

    if (!/^[\d+\-*/().\s%]+$/.test(math)) {
        return null;
    }

    try {
        const result = Function(
            '"use strict"; return (' + math + ')'
        )();

        if (Number.isFinite(result)) {
            return result;
        }
    } catch (_) {}

    return null;
}

function casualResponse(message) {
    const text = message.toLowerCase().trim();

    if (/^(hi|hello|hey|good morning|good evening)\b/.test(text)) {
        return "Good day, sir. All systems are operational. How can I help you?";
    }

    if (/how are you|how's everything/.test(text)) {
        return "Everything is running smoothly, sir. Thank you for asking. How are things with you?";
    }

    if (/thank you|thanks/.test(text)) {
        return "You're very welcome, sir. Always happy to assist.";
    }

    if (/who are you/.test(text)) {
        return "I am JARVIS, your personal digital assistant. My systems are still evolving.";
    }

    if (/good night/.test(text)) {
        return "Good night, sir. Rest well.";
    }

    return null;
}

function shouldResearch(message) {
    return /\b(research|investigate|look up|find out|latest|recent developments|current news|sources|compare|scientific studies|what happened|who won|today|this week)\b/i.test(message);
}

async function process(message, services) {
    const { memory, research } = services;

    const casual = casualResponse(message);

    if (casual) {
        return {
            answer: casual,
            mode: "conversation"
        };
    }

    if (/remember that|remember this/i.test(message)) {
        const value = message
            .replace(/remember that|remember this/i, "")
            .trim();

        if (value) {
            const key = "note_" + Date.now();

            memory.save(key, value);

            return {
                answer: "Understood, sir. I've saved that information in my memory.",
                mode: "memory"
            };
        }
    }

    if (/what do you remember|show me your memory/i.test(message)) {
        const data = memory.getAll();

        return {
            answer: Object.keys(data).length
                ? "Here is what I currently remember:\n" +
                  Object.values(data).map(x => x.value).join("\n")
                : "My memory is currently empty, sir.",
            mode: "memory"
        };
    }

    const result = calculate(message);

    if (result !== null) {
        return {
            answer: `The answer is ${result}.`,
            mode: "calculation"
        };
    }

    if (shouldResearch(message)) {
        const findings = await research.researchTopic(message);

        return {
            answer: findings.results.length
                ? "I've gathered some information. Here are the sources I found. I haven't independently verified every claim yet."
                : "I couldn't retrieve search results right now. The search service may be unavailable.",
            mode: "research",
            research: findings
        };
    }

    return {
        answer: "I'm listening, sir. I don't have enough reasoning capability to answer that confidently yet. My intelligence engine is still under development.",
        mode: "reasoning"
    };
}

module.exports = {
    process
};
