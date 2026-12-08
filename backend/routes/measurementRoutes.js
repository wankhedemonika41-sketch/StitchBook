
import express from "express";

import {
  addMeasurement,
  getCustomerMeasurements,
  getLatestMeasurement,
  getGarmentMeasurementHistory
} from "../controllers/measurementController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All measurement routes require owner authentication
router.use(protect);
router.use(authorizeRoles("owner"));

// Save new measurement version
router.post("/", addMeasurement);

// Get all measurement history for a customer
router.get("/:customerId", getCustomerMeasurements);

// Get latest measurement for a particular garment
router.get("/:customerId/latest/:garmentType", getLatestMeasurement);

// Get all versions for a particular garment
router.get("/:customerId/:garmentType", getGarmentMeasurementHistory);

export default router;
