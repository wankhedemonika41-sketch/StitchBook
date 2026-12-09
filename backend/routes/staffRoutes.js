
import express from "express";

import {
  createStaff,
  getStaff,
  updateStaffStatus,
  changeStaffPassword
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All staff routes require an authenticated owner
router.use(protect, authorizeRoles("owner"));

// Create staff account
router.post("/", createStaff);

// Get all staff members
router.get("/", getStaff);

// Activate or deactivate staff
router.patch("/:id/status", updateStaffStatus);

// Change staff password
router.patch("/:id/password", changeStaffPassword);

export default router;
