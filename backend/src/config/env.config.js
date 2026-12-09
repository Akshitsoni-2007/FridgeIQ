import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    CLIENT_URL: z.string().refine(value => {
        try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol) && value === url.origin;
        } catch {
            return false;
        }
    }, "Expected an HTTP or HTTPS origin without a path").default("http://localhost:5173"),
    GEMINI_MODEL: z.string().trim().min(1).default("gemini-3.1-flash-lite"),
    GROQ_MODEL: z.string().trim().min(1).default("openai/gpt-oss-120b")
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    const fields = [...new Set(result.error.issues.map(issue => issue.path.join(".")))];
    throw new Error(`Invalid environment configuration: ${fields.join(", ")}`);
}

export const env = Object.freeze(result.data);
