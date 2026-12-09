import { z } from "zod";

const nonEmpty = z.string().trim().min(1).max(1000);
const ingredient = z.strictObject({ name: nonEmpty, quantity: nonEmpty });
const missingIngredient = ingredient.extend({ optional: z.boolean() });
const substitution = z.strictObject({
    ingredient: nonEmpty,
    replacement: nonEmpty,
    quantity: nonEmpty
});

const recipe = z.strictObject({
    name: nonEmpty,
    description: nonEmpty,
    cookingTime: z.number().int().positive(),
    difficulty: z.enum(["easy", "medium", "hard"]),
    servings: z.number().int().min(1).max(20),
    diet: z.enum(["vegetarian", "non-vegetarian", "vegan", "eggetarian"]),
    availableIngredients: z.array(ingredient),
    pantryIngredients: z.array(ingredient),
    missingIngredients: z.array(missingIngredient),
    instructions: z.array(nonEmpty).min(1).max(30),
    substitutions: z.array(substitution)
});

export const recipeResponseValidator = z.strictObject({
    recipes: z.array(recipe).max(3)
});

const normalize = name => name.trim().toLowerCase();

const compatibleDiets = {
    any: ["vegetarian", "non-vegetarian", "vegan", "eggetarian"],
    vegetarian: ["vegetarian", "vegan"],
    vegan: ["vegan"],
    eggetarian: ["eggetarian", "vegetarian", "vegan"],
    "non-vegetarian": ["non-vegetarian", "eggetarian", "vegetarian", "vegan"]
};

export const isRecipeCompatible = (recipe, { ingredients, pantry, preferences }) => {
    const available = new Set(ingredients.map(normalize));
    const assumed = new Set(pantry.map(normalize));
    const seen = new Set();

    if (recipe.servings !== preferences.servings ||
        !compatibleDiets[preferences.diet]?.includes(recipe.diet)) return false;

    for (const [items, category] of [
        [recipe.availableIngredients, "available"],
        [recipe.pantryIngredients, "pantry"],
        [recipe.missingIngredients, "missing"]
    ]) {
        for (const item of items) {
            const name = normalize(item.name);
            const expected = available.has(name) ? "available" :
                assumed.has(name) ? "pantry" : "missing";
            if (seen.has(name) || category !== expected) return false;
            if (preferences.diet === "vegan" && name === "ghee") return false;
            seen.add(name);
        }
    }

    return seen.size > 0;
};
