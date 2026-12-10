import express from "express";
import { env } from "./config/env.config.js";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { openapi } from "./docs/openapi.js";
import recipeRoutes from "./routes/recipe.routes.js";
import { generalLimiter } from "./middleware/rateLimit.middleware.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";

import { requestLogger } from "./middleware/requestLogger.middleware.js";

const app = express();
app.set("trust proxy", env.TRUST_PROXY_HOPS === 0 ? false : env.TRUST_PROXY_HOPS);
app.use(requestLogger);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
    origin: (origin, callback) => callback(null, origin === env.CLIENT_URL),
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "X-AI-API-Key"],
    exposedHeaders: ["RateLimit", "RateLimit-Policy", "Retry-After", "X-Request-Id"],
    credentials: false
}));
app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true, message: "FridgeIQ API is running" });
});

if (env.NODE_ENV === "development") {
    app.get("/api/docs/openapi.json", (req, res) => res.json(openapi));
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi, {
        swaggerOptions: { persistAuthorization: false, validatorUrl: null }
    }));
}

app.use("/api", generalLimiter);
app.use(express.json({ limit: "16kb" }));
app.use("/api/recipes", recipeRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
