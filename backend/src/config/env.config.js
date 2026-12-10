import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),
    MAX_CONCURRENT_GENERATIONS: z.coerce.number().int().min(1).max(100).default(5),
    SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120000).default(25000),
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
}).superRefine((config, ctx) => {
    if (config.NODE_ENV === "production") {
        if (!config.CLIENT_URL.startsWith("https://")) {
            ctx.addIssue({ code: "custom", path: ["CLIENT_URL"], message: "Production requires an HTTPS frontend origin" });
        }
        if (config.CLIENT_URL.startsWith("https://") && URL.canParse(config.CLIENT_URL)) {
            const host = new URL(config.CLIENT_URL).hostname;
            if (["localhost", "127.0.0.1", "[::1]"].includes(host)) {
                ctx.addIssue({ code: "custom", path: ["CLIENT_URL"], message: "Production requires a deployed frontend origin" });
            }
        }
    }
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    const fields = [...new Set(result.error.issues.map(issue => issue.path.join(".")))];
    throw new Error(`Invalid environment configuration: ${fields.join(", ")}`);
}

export const env = Object.freeze(result.data);
