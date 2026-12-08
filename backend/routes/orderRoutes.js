
import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  updateOrderStatus,
  regenerateTrackingToken,
  trackOrderPublic
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public tracking route (no login required)
//router.get("/track/:token", trackOrderPublic);

// All order routes require authentication
router.use(protect);

// Create order - owner only
router.post(
  "/",
  authorizeRoles("owner"),
  createOrder
);

// Get all orders - owner and staff
router.get(
  "/",
  getOrders
);

// Regenerate tracking token - owner only
router.post(
  "/:id/regenerate-tracking-token",
  authorizeRoles("owner"),
  regenerateTrackingToken
);

// Get one order - owner and assigned staff
router.get(
  "/:id",
  getOrderById
);

// Update order details - owner only
router.put(
  "/:id",
  authorizeRoles("owner"),
  updateOrder
);

// Update order stage - owner and staff
router.patch(
  "/:id/stage",
  updateOrderStatus
);

export default router;
