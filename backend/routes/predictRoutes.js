const express = require("express");
const axios = require("axios");

const router = express.Router();

// Proxies prediction requests to the Flask ML service (ml/app.py)
const predict = async (req, res) => {
    const mlUrl = process.env.ML_API_URL || "http://127.0.0.1:5001/predict";

    try {
        const response = await axios.post(mlUrl, req.body, { timeout: 10000 });
        return res.status(200).json(response.data);
    } catch (error) {
        if (error.response) {
            // ML service answered with an error (e.g. 400 validation) - pass it through
            return res.status(error.response.status).json({
                success: false,
                error: error.response.data?.error || "Unable to generate fertilizer recommendation."
            });
        }

        console.error("ML service unreachable:", error.message);
        return res.status(503).json({
            success: false,
            error: "Recommendation engine is unavailable. Please try again later."
        });
    }
};

router.post("/", predict);

module.exports = router;
module.exports.predict = predict;
