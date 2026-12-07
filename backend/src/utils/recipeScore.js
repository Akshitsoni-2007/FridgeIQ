export const scoreRecipe = recipe => {
    const available = recipe.availableIngredients.length;
    const requiredMissingCount = recipe.missingIngredients.filter(item => !item.optional).length;
    const optionalMissingCount = recipe.missingIngredients.length - requiredMissingCount;
    const total = available + requiredMissingCount;

    return {
        ...recipe,
        matchScore: total ? Math.round(available / total * 100) : 100,
        requiredMissingCount,
        optionalMissingCount
    };
};

export const rankRecipes = recipes => recipes.map(scoreRecipe).sort((a, b) =>
    b.matchScore - a.matchScore ||
    a.requiredMissingCount - b.requiredMissingCount ||
    a.cookingTime - b.cookingTime
);
