import { getProvider } from "../providers/provider.factory.js";
import { aiConfig } from "../config/ai.config.js";
import { getPantry } from "../config/pantry.config.js";
import { buildRecipePrompt } from "../prompts/recipe.prompt.js";
import { recipeResponseValidator, isRecipeCompatible } from "../validators/recipe.response.validator.js";
import { rankRecipes } from "../utils/recipeScore.js";
import { ApiError } from "../utils/ApiError.js";
import { withRetry } from "../utils/retry.js";

const DEFAULT_PREFERENCES = {
    diet: "any",
    spiceLevel: "medium",
    mealType: "any",
    servings: 2
};

export const generateRecipes = async ({ ingredients, preferences = {}, ai }, { apiKey }, signal) => {
    signal?.throwIfAborted();
    const normalizedIngredients = [...new Set(
        ingredients.map(ingredient => ingredient.trim().toLowerCase())
    )];
    const resolvedPreferences = { ...DEFAULT_PREFERENCES, ...preferences };
    const pantry = getPantry(resolvedPreferences.diet);
    const context = { ingredients: normalizedIngredients, preferences: resolvedPreferences, pantry };
    const provider = getProvider(ai.provider);
    const prompt = buildRecipePrompt(context);

    const recipes = await withRetry(async timeoutMs => {
        const text = await provider.generate({
            ...prompt,
            apiKey,
            model: aiConfig[ai.provider].model,
            timeoutMs,
            signal
        });

        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch {
            throw new ApiError(502, "AI returned invalid JSON");
        }

        const result = recipeResponseValidator.safeParse(parsed);
        if (!result.success || !result.data.recipes.every(recipe => isRecipeCompatible(recipe, context))) {
            throw new ApiError(502, "AI returned an invalid recipe response");
        }

        return rankRecipes(result.data.recipes);
    }, { attemptTimeoutMs: aiConfig[ai.provider].timeoutMs, signal });

    return { provider: ai.provider, recipes };
};
