
import express from "express";

import { createStaff } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Only authenticated owners can create staff accounts
router.post("/", protect, authorizeRoles("owner"), createStaff);

export default router;
