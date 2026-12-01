const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Import configuration and routes
const { connectDB } = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const predictRoutes = require("./routes/predictRoutes");

// Initialize Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to FertiAI Backend API",
        status: "Server is running"
    });
});

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "FertiAI backend is healthy",
        timestamp: new Date().toISOString()
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Fertilizer prediction routes (proxy to ML service)
app.use("/api/predict", predictRoutes);

// Server configuration
const PORT = process.env.PORT || 5000;

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`FertiAI server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

// Initialize server
startServer();