import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../utils/ApiError.js";
import { aiConfig } from "../config/ai.config.js";

export const geminiProvider = {
    async generate({ systemPrompt, userPrompt, responseSchema, apiKey, model, timeoutMs = aiConfig.gemini.timeoutMs }) {
        const signal = AbortSignal.timeout(timeoutMs);

        try {
            const ai = new GoogleGenAI({ apiKey, vertexai: false });
            const response = await ai.models.generateContent({
                model,
                contents: userPrompt,
                config: {
                    abortSignal: signal,
                    systemInstruction: systemPrompt,
                    responseMimeType: "application/json",
                    responseJsonSchema: responseSchema
                }
            });

            const text = response.text;
            if (!text?.trim()) {
                throw new ApiError(502, "Gemini returned an empty response");
            }

            return text;
        } catch (error) {
            console.error("Gemini error:", {
                name: error.name,
                status: error.status,
                code: error.code,
                causeCode: error.cause?.code
            });
            

            if (error instanceof ApiError) throw error;

            if (signal.aborted || error.name === "TimeoutError" || Number(error.status) === 504) {
                throw new ApiError(504, "Gemini request timed out");
            }

            const status = Number(error.status);
            if (status === 401 || (status === 400 && /API_KEY_INVALID|API key not valid/i.test(error.message || ""))) {
                throw new ApiError(401, "Invalid Gemini API key");
            }
            if (status === 403) throw new ApiError(403, "Gemini access denied");
            if (status === 429) throw new ApiError(429, "Gemini quota or rate limit exceeded");
            if (status === 404) throw new ApiError(502, "Configured Gemini model is unavailable");
            if (status === 503) throw new ApiError(503, "Gemini is temporarily unavailable");

            throw new ApiError(502, "Gemini request failed");
        }
    }
};
