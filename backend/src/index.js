import express from "express";
import cors from "cors";
import helmet from "helmet";
import recipeRoutes from "./routes/recipe.routes.js";
import { generalLimiter } from "./middleware/rateLimit.middleware.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true, message: "FridgeIQ API is running" });
});

app.use("/api", generalLimiter);
app.use(express.json());
app.use("/api/recipes", recipeRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
