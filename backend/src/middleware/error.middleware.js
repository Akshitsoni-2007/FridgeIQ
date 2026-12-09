import { ApiError } from "../utils/ApiError.js";
import { logger } from "../utils/logger.js";

export const notFound = (req, res, next) => {
    next(new ApiError(404, "Route not found"));
};

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Malformed JSON request" });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({ success: false, message: "Request body too large" });
    }

    if (err instanceof ApiError && Number.isInteger(err.statusCode)
        && err.statusCode >= 400 && err.statusCode <= 599) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors.length > 0 ? { errors: err.errors } : {})
        });
    }

    logger.error({ requestId: req.requestId }, "Unexpected request error");
    return res.status(500).json({ success: false, message: "Internal server error" });
};
