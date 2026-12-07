import { z } from "zod";

export const recipeSchema = z.object({
    ingredients: z.array(z.string().trim().min(1).max(80))
        .min(1, "At least one ingredient is required").max(50),
    preferences: z.object({
        diet: z.enum(["vegetarian", "non-vegetarian", "vegan", "eggetarian", "any"]).optional(),
        spiceLevel: z.enum(["mild", "medium", "hot"]).optional(),
        mealType: z.enum(["breakfast", "lunch", "dinner", "snack", "any"]).optional(),
        servings: z.number().int().min(1).max(20).optional()
    }).default({}),
    ai: z.object({
        provider: z.enum(["gemini", "groq"]).default("groq")
    }).default({ provider: "groq" })
});
