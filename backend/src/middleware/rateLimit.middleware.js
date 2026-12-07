import { rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/ApiError.js";

const createLimiter = (windowMs, limit, message, identifier) => rateLimit({
    windowMs,
    limit,
    identifier,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res, next) => next(new ApiError(429, message))
});

export const generalLimiter = createLimiter(
    15 * 60 * 1000, 100, "Too many API requests. Please try again later.", "general-api"
);

export const recipeLimiter = createLimiter(
    60 * 1000, 10, "Too many recipe requests. Please try again later.", "recipe-generation"
);
