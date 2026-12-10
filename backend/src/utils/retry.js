import { setTimeout as sleep } from "node:timers/promises";
import { ApiError } from "./ApiError.js";
import { retryConfig } from "../config/ai.config.js";

const RETRYABLE_MESSAGES = new Set([
    "AI returned invalid JSON",
    "AI returned an invalid recipe response",
    "Groq returned an empty response",
    "Gemini returned an empty response"
]);

export const withRetry = async (operation, {
    maxAttempts = retryConfig.maxAttempts,
    budgetMs = retryConfig.budgetMs,
    attemptTimeoutMs = retryConfig.attemptTimeoutMs,
    baseDelayMs = retryConfig.baseDelayMs,
    jitterFactor = retryConfig.jitterFactor,
    signal
} = {}) => {
    const deadline = performance.now() + budgetMs;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        signal?.throwIfAborted();
        const remaining = Math.floor(deadline - performance.now());
        if (remaining <= 0) throw new ApiError(504, "AI request timed out");

        try {
            const result = await operation(Math.min(remaining, attemptTimeoutMs));
            signal?.throwIfAborted();
            return result;
        } catch (error) {
            signal?.throwIfAborted();
            const retryable = error instanceof ApiError && (
                [503, 504].includes(error.statusCode) ||
                RETRYABLE_MESSAGES.has(error.message)
            );
            if (!retryable || attempt === maxAttempts) throw error;

            const backoff = baseDelayMs * 2 ** (attempt - 1);
            const jitter = 1 - jitterFactor + Math.random() * 2 * jitterFactor;
            const delay = Math.round(backoff * jitter);
            if (deadline - performance.now() <= delay + 1000) throw error;
            await sleep(delay, undefined, { signal });
        }
    }
};
