
import mongoose from "mongoose";
import MeasurementSet from "../models/MeasurementSet.js";
import Customer from "../models/Customer.js";

// Allowed measurement fields for each garment
const garmentFields = {
  Blouse: [
    "bust",
    "waist",
    "shoulder",
    "blouseLength",
    "sleeveLength",
    "armhole",
    "neckDepth",
    "frontNeckWidth",
    "backNeckDepth",
    "underBust"
  ],

  Kurta: [
    "chest",
    "waist",
    "hip",
    "shoulder",
    "kurtaLength",
    "sleeveLength",
    "armhole",
    "neckDepth",
    "neckWidth",
    "wrist"
  ],

  Shirt: [
    "chest",
    "waist",
    "hip",
    "shoulder",
    "shirtLength",
    "sleeveLength",
    "neck",
    "sleeveOpening",
    "cuff",
    "armhole"
  ]
};

// 1. Add new measurement version
export const addMeasurement = async (req, res) => {
  try {
    const { garmentType, measurements } = req.body;

    // Read customer ID from the new URL or old request body
    const customerId = req.params.id || req.body.customerId;

    if (!customerId || !garmentType || !measurements) {
      return res.status(400).json({
        success: false,
        message: "Customer, garment type and measurements are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const allowedFields = garmentFields[garmentType];

    if (!allowedFields) {
      return res.status(400).json({
        success: false,
        message: "Invalid garment type"
      });
    }

    const suppliedFields = Object.keys(measurements);

    const hasInvalidFields = suppliedFields.some(
      (field) => !allowedFields.includes(field)
    );

    if (hasInvalidFields) {
      return res.status(400).json({
        success: false,
        message: "Invalid measurement fields for this garment"
      });
    }

    const hasMissingFields = allowedFields.some(
      (field) =>
        measurements[field] === undefined ||
        measurements[field] === null ||
        measurements[field] === ""
    );

    if (hasMissingFields) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required measurements"
      });
    }

    const hasInvalidValues = allowedFields.some(
      (field) =>
        typeof measurements[field] !== "number" ||
        !Number.isFinite(measurements[field]) ||
        measurements[field] <= 0
    );

    if (hasInvalidValues) {
      return res.status(400).json({
        success: false,
        message: "All measurements must be positive numbers in inches"
      });
    }

    const latestMeasurement = await MeasurementSet.findOne({
      customer: customerId,
      garmentType
    }).sort({ version: -1 });

    const nextVersion = latestMeasurement
      ? latestMeasurement.version + 1
      : 1;

    const measurement = await MeasurementSet.create({
      customer: customerId,
      garmentType,
      version: nextVersion,
      measurements
    });

    return res.status(201).json({
      success: true,
      message: "Measurements saved successfully",
      data: measurement
    });
  } catch (error) {
    console.error("Add Measurement Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Measurement version conflict. Please try again."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to save measurements"
    });
  }
};

// 2. Get all measurement history for a customer
export const getCustomerMeasurements = async (req, res) => {
  try {
    // Read customer ID from the new URL parameter
    const customerId = req.params.id || req.params.customerId;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const measurements = await MeasurementSet.find({
      customer: customerId
    }).sort({ garmentType: 1, version: -1 });

    return res.status(200).json({
      success: true,
      count: measurements.length,
      data: measurements
    });
  } catch (error) {
    console.error("Get Measurements Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve measurements"
    });
  }
};

// 3. Get latest measurement for a customer and garment
export const getLatestMeasurement = async (req, res) => {
  try {
    const { garmentType } = req.params;

    // Read customer ID from the new URL parameter
    const customerId = req.params.id || req.params.customerId;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    if (!garmentFields[garmentType]) {
      return res.status(400).json({
        success: false,
        message: "Invalid garment type"
      });
    }

    const measurement = await MeasurementSet.findOne({
      customer: customerId,
      garmentType
    }).sort({ version: -1 });

    if (!measurement) {
      return res.status(404).json({
        success: false,
        message: "No measurements found for this garment"
      });
    }

    return res.status(200).json({
      success: true,
      data: measurement
    });
  } catch (error) {
    console.error("Get Latest Measurement Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve latest measurement"
    });
  }
};

// 4. Get measurement history for a specific garment
export const getGarmentMeasurementHistory = async (req, res) => {
  try {
    const { garmentType } = req.params;

    // Read customer ID from the new URL parameter
    const customerId = req.params.id || req.params.customerId;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    if (!garmentFields[garmentType]) {
      return res.status(400).json({
        success: false,
        message: "Invalid garment type"
      });
    }

    const measurements = await MeasurementSet.find({
      customer: customerId,
      garmentType
    }).sort({ version: -1 });

    return res.status(200).json({
      success: true,
      count: measurements.length,
      data: measurements
    });
  } catch (error) {
    console.error("Get Garment History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve garment history"
    });
  }
};
