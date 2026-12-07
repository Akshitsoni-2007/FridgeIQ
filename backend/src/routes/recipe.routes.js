import { Router } from "express";
import { generateRecipes } from "../controllers/recipe.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { recipeSchema } from "../validators/recipe.validator.js";
import { requireAiCredentials } from "../middleware/aiAuth.middleware.js";

import { recipeLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

router.post("/generate", recipeLimiter, validate(recipeSchema), requireAiCredentials, generateRecipes);

export default router;
