
import mongoose from "mongoose";

const measurementSetSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"]
    },

    garmentType: {
      type: String,
      required: [true, "Garment type is required"],
      enum: ["Blouse", "Kurta", "Shirt"]
    },

    version: {
      type: Number,
      required: true,
      min: 1
    },

    measurements: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, "Measurements are required"]
    }
  },
  { timestamps: true }
);

// Prevent duplicate version numbers for the same
// customer and garment type.
measurementSetSchema.index(
  { customer: 1, garmentType: 1, version: 1 },
  { unique: true }
);

const MeasurementSet = mongoose.model(
  "MeasurementSet",
  measurementSetSchema
);

export default MeasurementSet;
