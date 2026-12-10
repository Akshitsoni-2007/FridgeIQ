import { ApiError } from "./ApiError.js";

export function createConcurrencyLimiter(limit) {
    let active = 0;
    return async function run(operation) {
        if (active >= limit) throw new ApiError(503, "Recipe generation is busy. Please try again later.");
        active++;
        try {
            return await operation();
        } finally {
            active--;
        }
    };
}