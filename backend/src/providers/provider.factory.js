import { ApiError } from "../utils/ApiError.js";
import { geminiProvider } from "./gemini.provider.js";
import { groqProvider } from "./groq.provider.js";

const providers = new Map([
    ["gemini", geminiProvider],
    ["groq", groqProvider]
]);

export const getProvider = (name) => {
    const provider = providers.get(name);

    if (!provider) {
        throw new ApiError(400, "Unsupported AI provider");
    }

    return provider;
};
