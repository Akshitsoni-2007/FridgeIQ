import { generateRecipes as generateRecipesService } from "../services/recipe.service.js";

import { logger } from "../utils/logger.js";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.config.js";
import { createConcurrencyLimiter } from "../utils/concurrency.js";

const runGeneration = createConcurrencyLimiter(env.MAX_CONCURRENT_GENERATIONS);

export const generateRecipes = async (req, res) => {
    const started = performance.now();
    const provider = req.body.ai.provider;
    const controller = new AbortController();
    const onClose = () => {
        if (!res.writableFinished) controller.abort();
    };
    res.once("close", onClose);
    if (res.destroyed) controller.abort();
    let data;
    try {
        controller.signal.throwIfAborted();
        data = await runGeneration(() => generateRecipesService(req.body, req.aiCredentials, controller.signal));
        if (controller.signal.aborted || res.destroyed) return;
        logger.info({ requestId: req.requestId, provider, durationMs: Math.round(performance.now() - started), recipeCount: data.recipes.length }, "Recipe generation completed");
    } catch (error) {
        if (controller.signal.aborted || res.destroyed) {
            logger.info({ requestId: req.requestId, provider }, "Recipe generation cancelled");
            return;
        }
        logger.warn({ requestId: req.requestId, provider, durationMs: Math.round(performance.now() - started), statusCode: error instanceof ApiError ? error.statusCode : 500 }, "Recipe generation failed");
        throw error;
    } finally {
        res.off("close", onClose);
    }

    return res.status(200).json({
        success: true,
        message: "Recipes generated successfully",
        data
    });
};
