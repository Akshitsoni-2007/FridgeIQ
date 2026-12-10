import { env } from "./src/config/env.config.js";
import app from "./src/index.js";
import { logger } from "./src/utils/logger.js";

const PORT = env.PORT;

const server = app.listen(PORT, "0.0.0.0", () => {
    logger.info({ port: PORT }, "FridgeIQ server running");
});

let shuttingDown = false;
function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, "Server shutting down");
    const deadline = setTimeout(() => {
        logger.warn("Shutdown deadline exceeded");
        server.closeAllConnections();
        process.exit(1);
    }, env.SHUTDOWN_TIMEOUT_MS);
    server.close(error => {
        clearTimeout(deadline);
        logger.info("Server closed");
        process.exit(error ? 1 : 0);
    });
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
