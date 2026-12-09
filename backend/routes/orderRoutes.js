
import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  updateOrderStatus,
  regenerateTrackingToken,
  getOrderTrackingToken,
  uploadFabricImage
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import uploadFabric from "../middleware/fabricUpload.js";

const router = express.Router();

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

// Get existing tracking token for PDF generation - owner only
router.get(
  "/:id/tracking-token",
  authorizeRoles("owner"),
  getOrderTrackingToken
);

// Upload fabric image - owner only
router.post(
  "/:id/fabric-image",
  authorizeRoles("owner"),
  uploadFabric.single("fabricImage"),
  uploadFabricImage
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
