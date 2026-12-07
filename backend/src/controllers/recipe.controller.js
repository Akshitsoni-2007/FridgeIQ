import { generateRecipes as generateRecipesService } from "../services/recipe.service.js";

export const generateRecipes = async (req, res) => {
    const data = await generateRecipesService(req.body, req.aiCredentials);

    return res.status(200).json({
        success: true,
        message: "Recipes generated successfully",
        data
    });
};
