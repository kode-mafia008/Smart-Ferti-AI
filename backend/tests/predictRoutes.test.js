const test = require("node:test");
const assert = require("node:assert");
const axios = require("axios");
const { predict } = require("../routes/predictRoutes");

const fakeRes = () => {
    const res = {};
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (body) => { res.body = body; return res; };
    return res;
};

const originalPost = axios.post;
test.afterEach(() => { axios.post = originalPost; });

test("passes ML success response through", async () => {
    axios.post = async () => ({ data: { success: true, recommended_fertilizer: "Urea" } });
    const res = await predict({ body: {} }, fakeRes());
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.recommended_fertilizer, "Urea");
});

test("passes ML validation error through", async () => {
    axios.post = async () => {
        throw { response: { status: 400, data: { success: false, error: "Missing features: Crop Type" } } };
    };
    const res = await predict({ body: {} }, fakeRes());
    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(res.body.error, "Missing features: Crop Type");
});

test("returns 503 when ML service is down", async () => {
    axios.post = async () => { throw new Error("connect ECONNREFUSED"); };
    const res = await predict({ body: {} }, fakeRes());
    assert.strictEqual(res.statusCode, 503);
    assert.strictEqual(res.body.success, false);
});
