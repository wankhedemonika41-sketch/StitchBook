
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    // Unique order identification
    orderCode: {
      type: String,
      required: [true, "Order code is required"],
      unique: true,
      trim: true
    },

    // Customer who placed the order
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"]
    },

    // Garment selected by the customer
    garmentType: {
      type: String,
      required: [true, "Garment type is required"],
      enum: ["Blouse", "Kurta", "Shirt"]
    },

    // Exact measurement version used for this order
    measurementSet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MeasurementSet",
      required: [true, "Measurement set is required"]
    },

    // Expected delivery date
    deliveryDate: {
      type: Date,
      required: [true, "Delivery date is required"]
    },

    // Total order amount
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Price cannot be negative"]
    },

    // Amount received in advance
    advancePaid: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Advance cannot be negative"]
    },

    // Staff member responsible for the order
    assignedStaff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Staff assignment is required"]
    },

    // Current tailoring stage
    status: {
      type: String,
      enum: [
        "Received",
        "Cutting",
        "Stitching",
        "Ready",
        "Delivered"
      ],
      default: "Received"
    },

    // Fabric photo URL (local or Cloudinary)
    fabricImageUrl: {
      type: String,
      default: null
    },

    // Name or description of the selected fabric
    fabricName: {
      type: String,
      trim: true,
      default: null,
      maxlength: [100, "Fabric name cannot exceed 100 characters"]
    },

    // Cloudinary public ID for image management
    fabricImagePublicId: {
      type: String,
      default: null
    },

    // Random token used for public QR tracking
    trackingToken: {
      type: String,
      required: true,
      unique: true,
      select: false
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Calculate remaining payment automatically
orderSchema.virtual("balanceDue").get(function () {
  return this.totalPrice - this.advancePaid;
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
