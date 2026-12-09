import { recipeResponseSchema } from "../prompts/recipe.prompt.js";

const recipe = recipeResponseSchema.properties.recipes.items;
const errorResponse = description => ({
    description,
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
});

export const openapi = {
    openapi: "3.0.3",
    info: { title: "FridgeIQ API", version: "1.0.0", description: "Indian recipe generation using your own Gemini or Groq API key. Keys are sent per request; provider usage may incur charges." },
    servers: [{ url: "/" }],
    paths: {
        "/api/health": {
            get: {
                summary: "Check API health",
                responses: {
                    200: { description: "API running", content: { "application/json": { schema: {
                        type: "object", required: ["success", "message"],
                        properties: { success: { type: "boolean", example: true }, message: { type: "string", example: "FridgeIQ API is running" } }
                    } } } }
                }
            }
        },
        "/api/recipes/generate": {
            post: {
                summary: "Generate ranked Indian recipes",
                description: "General limit: 100 requests per 15 minutes per IP; recipe limit: 10 per minute per IP. JSON body limit: 16 KB. Returns zero to three recipes.",
                security: [{ AiApiKey: [] }],
                requestBody: { required: true, content: { "application/json": {
                    schema: { $ref: "#/components/schemas/RecipeRequest" },
                    example: { ingredients: ["paneer", "onion", "tomato"], preferences: { diet: "vegetarian", spiceLevel: "medium", mealType: "dinner", servings: 2 }, ai: { provider: "groq" } }
                } } },
                responses: {
                    200: { description: "Recipes generated successfully", content: { "application/json": { schema: { $ref: "#/components/schemas/RecipeResponse" } } } },
                    400: errorResponse("Invalid request or malformed JSON"),
                    401: errorResponse("Missing, malformed or invalid API key"),
                    403: errorResponse("Provider access denied"),
                    413: errorResponse("Payload too large"),
                    429: errorResponse("Local or provider rate limit exceeded"),
                    500: errorResponse("Internal server error"),
                    502: errorResponse("Provider or response failure"),
                    503: errorResponse("Provider unavailable"),
                    504: errorResponse("Provider timeout")
                }
            }
        }
    },
    components: {
        securitySchemes: { AiApiKey: { type: "apiKey", in: "header", name: "X-AI-API-Key", description: "Use a key for the selected provider. Do not share your key." } },
        schemas: {
            RecipeRequest: {
                type: "object", required: ["ingredients"],
                properties: {
                    ingredients: { type: "array", minItems: 1, maxItems: 50, items: { type: "string", minLength: 1, maxLength: 80, description: "Plain ingredient name; Unicode letters and common punctuation allowed." } },
                    preferences: { type: "object", properties: {
                        diet: { type: "string", enum: ["vegetarian", "non-vegetarian", "vegan", "eggetarian", "any"], default: "any" },
                        spiceLevel: { type: "string", enum: ["mild", "medium", "hot"], default: "medium" },
                        mealType: { type: "string", enum: ["breakfast", "lunch", "dinner", "snack", "any"], default: "any" },
                        servings: { type: "integer", minimum: 1, maximum: 20, default: 2 }
                    } },
                    ai: { type: "object", properties: { provider: { type: "string", enum: ["gemini", "groq"], default: "groq" } } }
                }
            },
            Recipe: {
                ...recipe,
                required: [...recipe.required, "matchScore", "requiredMissingCount", "optionalMissingCount"],
                properties: {
                    ...recipe.properties,
                    matchScore: { type: "integer", minimum: 0, maximum: 100, description: "Percentage of available ingredients among available and required missing ingredients; pantry and optional items excluded." },
                    requiredMissingCount: { type: "integer", minimum: 0 },
                    optionalMissingCount: { type: "integer", minimum: 0 }
                }
            },
            RecipeResponse: {
                type: "object", required: ["success", "message", "data"],
                properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Recipes generated successfully" },
                    data: { type: "object", required: ["provider", "recipes"], properties: {
                        provider: { type: "string", enum: ["gemini", "groq"] },
                        recipes: { type: "array", maxItems: 3, items: { $ref: "#/components/schemas/Recipe" } }
                    } }
                }
            },
            Error: { type: "object", required: ["success", "message"], properties: {
                success: { type: "boolean", example: false },
                message: { type: "string" },
                errors: { type: "array", items: { type: "object", properties: { field: { type: "string" }, message: { type: "string" } } } }
            } }
        }
    }
};
