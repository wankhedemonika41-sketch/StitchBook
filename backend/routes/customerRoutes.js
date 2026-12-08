
import express from "express";

import {
  addCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer
} from "../controllers/customerController.js";

import {
  addMeasurement,
  getCustomerMeasurements,
  getLatestMeasurement,
  getGarmentMeasurementHistory
} from "../controllers/measurementController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Protect all customer and measurement routes
router.use(protect);
router.use(authorizeRoles("owner"));

// Add a new customer
router.post("/", addCustomer);

// Get all customers or search customers
router.get("/", getCustomers);

// Get a single customer
router.get("/:id", getCustomerById);

// Update customer details
router.put("/:id", updateCustomer);

// Save a new measurement set for a customer
router.post("/:id/measurements", addMeasurement);

// Get all measurement sets of a customer
router.get("/:id/measurements", getCustomerMeasurements);

// Get the latest measurement of a specific garment
router.get(
  "/:id/measurements/latest/:garmentType",
  getLatestMeasurement
);

// Get measurement history for a specific garment
router.get(
  "/:id/measurements/:garmentType",
  getGarmentMeasurementHistory
);

export default router;
