import Groq from "groq-sdk";
import { ApiError } from "../utils/ApiError.js";
import { aiConfig } from "../config/ai.config.js";

export const groqProvider = {
    async generate({ systemPrompt, userPrompt, responseSchema, apiKey, model, timeoutMs = aiConfig.groq.timeoutMs, signal }) {
        try {
            const client = new Groq({
                apiKey,
                timeout: timeoutMs,
                maxRetries: 0
            });

            const response = await client.chat.completions.create({
                model,
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                response_format: {
                    type: "json_schema",
                    json_schema: { name: "recipe_response", strict: true, schema: responseSchema }
                },
                max_completion_tokens: 4096
            }, { signal });

            const text = response.choices?.[0]?.message?.content;
            if (!text?.trim()) {
                throw new ApiError(502, "Groq returned an empty response");
            }

            return text;
        } catch (error) {
            signal?.throwIfAborted();
            if (error instanceof ApiError) throw error;

            const status = Number(error.status);
            if (error instanceof Groq.APIConnectionTimeoutError || status === 408 || status === 504) {
                throw new ApiError(504, "Groq request timed out");
            }
            if (status === 401) throw new ApiError(401, "Invalid Groq API key");
            if (status === 403) throw new ApiError(403, "Groq access denied");
            if (status === 429) throw new ApiError(429, "Groq quota or rate limit exceeded");
            if (status === 404) throw new ApiError(502, "Configured Groq model is unavailable");
            if (status === 503) throw new ApiError(503, "Groq is temporarily unavailable");

            throw new ApiError(502, "Groq request failed");
        }
    }
};
