import { ApiError } from "../utils/ApiError.js";

export const requireAiCredentials = (req, res, next) => {
    const apiKey = req.get("X-AI-API-Key")?.trim();

    if (!apiKey || apiKey.length > 512 || /[\s,]/.test(apiKey)) {
        return next(new ApiError(401, "Missing or malformed AI API key"));
    }

    req.aiCredentials = { apiKey };
    next();
};
