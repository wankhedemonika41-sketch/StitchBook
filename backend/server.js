
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";
import configureDNS from "./config/dns.js";
import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import { trackOrderPublic } from "./controllers/orderController.js";
import path from "node:path";

// Load environment variables
dotenv.config();

// Configure DNS before connecting to MongoDB
if (process.env.NODE_ENV !== "production") {
  configureDNS();
}

// Initialize Express
const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json());

// Serve local uploaded images during development
if (process.env.NODE_ENV !== "production") {
  app.use(
    "/uploads",
    express.static(path.join(process.cwd(), "uploads"))
  );
}


// Authentication routes
app.use("/api/auth", authRoutes);

// Staff routes
app.use("/api/staff", staffRoutes);

// Customer routes
app.use("/api/customers", customerRoutes);

//measurement routes

// Public order tracking - no login required
app.get("/api/track/:token", trackOrderPublic);

//order routes
app.use("/api/orders", orderRoutes);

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

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`StitchBook Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
