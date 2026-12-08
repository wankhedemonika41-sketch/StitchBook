
import express from "express";

import {
  addCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer
} from "../controllers/customerController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Protect all customer routes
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

export default router;
