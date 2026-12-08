import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import dns from "node:dns";
import connectDB from "./config/db.js";

// Load environment variables
dotenv.config();

// Local DNS workaround for MongoDB Atlas SRV lookup
if (process.env.DNS_SERVER) {
    dns.setServers([process.env.DNS_SERVER]);
    console.log("Custom DNS configured:", process.env.DNS_SERVER);
} else {
    console.log("DNS_SERVER is missing from .env");
}
// Initialize Express
const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());

// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to StitchBook API"
    });
});

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`StitchBook Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
