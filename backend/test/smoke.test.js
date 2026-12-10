import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import app from "../src/index.js";

let server, base;
before(async () => {
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    base = `http://127.0.0.1:${server.address().port}`;
});

test("CORS permits configured origin only", async () => {
    const { env } = await import("../src/config/env.config.js");
    const allowed = await fetch(base + "/api/recipes/generate", {
        method: "OPTIONS",
        headers: {
            Origin: env.CLIENT_URL,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type,x-ai-api-key"
        }
    });
    assert.equal(allowed.status, 204);
    assert.equal(allowed.headers.get("access-control-allow-origin"), env.CLIENT_URL);
    assert.match(allowed.headers.get("access-control-allow-headers"), /X-AI-API-Key/i);
    const denied = await fetch(base + "/api/health", {
        headers: { Origin: "https://untrusted.invalid" }
    });
    assert.equal(denied.headers.get("access-control-allow-origin"), null);
    await denied.json();
});
after(async () => {
    if (server) await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
});
const post = (body, headers = {}) => fetch(base + "/api/recipes/generate", {
    method: "POST", headers: { "Content-Type": "application/json", ...headers }, body
});

test("health and request ID", async () => {
    const res = await fetch(base + "/api/health");
    assert.equal(res.status, 200);
    assert.ok(res.headers.get("x-request-id"));
    assert.equal((await res.json()).success, true);
});
test("unknown route", async () => {
    const res = await fetch(base + "/unknown");
    assert.equal(res.status, 404);
    assert.equal((await res.json()).success, false);
});
test("invalid ingredient list", async () => {
    const res = await post(JSON.stringify({ ingredients: [] }));
    assert.equal(res.status, 400);
    await res.json();
});
test("malformed JSON", async () => {
    const res = await post("{");
    assert.equal(res.status, 400);
    await res.json();
});
test("oversized body", async () => {
    const res = await post(JSON.stringify({ ingredients: ["x".repeat(17000)] }));
    assert.equal(res.status, 413);
    await res.json();
});
test("missing key with valid Unicode ingredient", async () => {
    const res = await post(JSON.stringify({ ingredients: ["लाल मिर्च", "paneer"] }));
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("cache-control"), "no-store");
    await res.json();
});
test("markup ingredient rejected", async () => {
    const res = await post(JSON.stringify({ ingredients: ["<script>"] }));
    assert.equal(res.status, 400);
    await res.json();
});
test("malformed key", async () => {
    const res = await post(JSON.stringify({ ingredients: ["paneer"] }), { "X-AI-API-Key": "fake key" });
    assert.equal(res.status, 401);
    await res.json();
});
test("recipe rate limit", async () => {
    for (let i = 0; i < 7; i++) {
        const res = await post(JSON.stringify({ ingredients: ["paneer"] }));
        assert.equal(res.status, i < 6 ? 401 : 429);
        await res.json();
    }
});
