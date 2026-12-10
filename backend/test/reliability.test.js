import { test } from "node:test";
import assert from "node:assert/strict";
import { createConcurrencyLimiter } from "../src/utils/concurrency.js";
import { withRetry } from "../src/utils/retry.js";
import { ApiError } from "../src/utils/ApiError.js";

test("concurrency rejects excess work and releases slots", async () => {
    const run = createConcurrencyLimiter(1);
    let release;
    const pending = run(() => new Promise(resolve => { release = resolve; }));
    await assert.rejects(run(() => 2), { statusCode: 503 });
    release(1);
    assert.equal(await pending, 1);
    await assert.rejects(run(() => { throw new Error("failure"); }), /failure/);
    assert.equal(await run(() => 3), 3);
});

test("already cancelled request never starts an attempt", async () => {
    const controller = new AbortController();
    controller.abort();
    let attempts = 0;
    await assert.rejects(withRetry(() => { attempts++; }, { signal: controller.signal }), { name: "AbortError" });
    assert.equal(attempts, 0);
});

test("cancellation during retry backoff prevents further attempts", async () => {
    const controller = new AbortController();
    let attempts = 0;
    const pending = withRetry(async () => {
        attempts++;
        throw new ApiError(503, "Unavailable");
    }, { signal: controller.signal, baseDelayMs: 1000, jitterFactor: 0 });
    setImmediate(() => controller.abort());
    await assert.rejects(pending, { name: "AbortError" });
    assert.equal(attempts, 1);
});