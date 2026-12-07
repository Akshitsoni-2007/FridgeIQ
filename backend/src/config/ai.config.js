export const retryConfig = Object.freeze({
    maxAttempts: 2,
    budgetMs: 45000,
    attemptTimeoutMs: 20000,
    baseDelayMs: 500,
    jitterFactor: 0.2
});

export const aiConfig = {
    gemini: {
        model: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
        timeoutMs: retryConfig.attemptTimeoutMs
    },
    groq: {
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        timeoutMs: retryConfig.attemptTimeoutMs
    }
};
