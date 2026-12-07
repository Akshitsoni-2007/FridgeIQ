import "dotenv/config";
import app from "./src/index.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`FridgeIQ server running on port ${PORT}`);
});
