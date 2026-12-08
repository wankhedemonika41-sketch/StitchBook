
import express from "express";

import {
  loginUser,
  createStaff,
  getMe
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Owner and Staff login
router.post("/login", loginUser);

// Only Owner can create Staff
router.post(
  "/staff",
  protect,
  authorizeRoles("owner"),
  createStaff
);

// Get logged-in user details
router.get("/me", protect, getMe);

export default router;
