import { env } from "./env.config.js";

export const retryConfig = Object.freeze({
    maxAttempts: 2,
    budgetMs: 45000,
    attemptTimeoutMs: 20000,
    baseDelayMs: 500,
    jitterFactor: 0.2
});

export const aiConfig = {
    gemini: {
        model: env.GEMINI_MODEL,
        timeoutMs: retryConfig.attemptTimeoutMs
    },
    groq: {
        model: env.GROQ_MODEL,
        timeoutMs: retryConfig.attemptTimeoutMs
    }
};
