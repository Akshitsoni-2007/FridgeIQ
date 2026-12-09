import { env } from "./src/config/env.config.js";
import app from "./src/index.js";

const PORT = env.PORT;

app.listen(PORT, () => {
    console.log(`FridgeIQ server running on port ${PORT}`);
});
