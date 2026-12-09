import { generateRecipes as generateRecipesService } from "../services/recipe.service.js";

import { logger } from "../utils/logger.js";
import { ApiError } from "../utils/ApiError.js";

export const generateRecipes = async (req, res) => {
    const started = performance.now();
    const provider = req.body.ai.provider;
    let data;
    try {
        data = await generateRecipesService(req.body, req.aiCredentials);
        logger.info({ requestId: req.requestId, provider, durationMs: Math.round(performance.now() - started), recipeCount: data.recipes.length }, "Recipe generation completed");
    } catch (error) {
        logger.warn({ requestId: req.requestId, provider, durationMs: Math.round(performance.now() - started), statusCode: error instanceof ApiError ? error.statusCode : 500 }, "Recipe generation failed");
        throw error;
    }

    return res.status(200).json({
        success: true,
        message: "Recipes generated successfully",
        data
    });
};
