export const DEFAULT_PANTRY = Object.freeze([
    "water", "salt", "sugar", "cooking oil", "ghee",
    "turmeric powder", "red chili powder", "cumin seeds",
    "coriander powder", "garam masala", "black pepper"
]);

export const getPantry = (diet) =>
    DEFAULT_PANTRY.filter(item => diet !== "vegan" || item !== "ghee");
