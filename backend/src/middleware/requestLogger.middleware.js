import { randomUUID } from "node:crypto";
import { logger } from "../utils/logger.js";

export const requestLogger = (req, res, next) => {
    const requestId = randomUUID();
    const started = performance.now();
    const path = req.path;
    const endpoint = ["/api/health", "/api/recipes/generate"].includes(path)
        ? path : "other";
    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);

    const log = aborted => {
        const statusCode = aborted ? null : res.statusCode;
        const level = aborted || statusCode >= 400 ? (statusCode >= 500 ? "error" : "warn") : "info";
        logger[level]({
            requestId, endpoint, method: req.method, statusCode,
            durationMs: Math.round(performance.now() - started), aborted
        }, "HTTP request");
    };
    res.once("finish", () => log(false));
    res.once("close", () => { if (!res.writableFinished) log(true); });
    next();
};
