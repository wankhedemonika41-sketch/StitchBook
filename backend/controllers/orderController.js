
import mongoose from "mongoose";

import Order from "../models/Order.js";
import Customer from "../models/Customer.js";
import MeasurementSet from "../models/MeasurementSet.js";
import User from "../models/User.js";

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import cloudinary, {
  configureCloudinary
} from "../config/cloudinary.js";

// Allowed order stages
const orderStages = [
  "Received",
  "Cutting",
  "Stitching",
  "Ready",
  "Delivered"
];

// Generate a unique order code
const generateOrderCode = async () => {
  let orderCode;
  let exists = true;

  while (exists) {
    const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
    orderCode = `STB-${Date.now()}-${randomPart}`;

    exists = await Order.findOne({ orderCode });
  }

  return orderCode;
};

// Generate a secure random tracking token
const generateTrackingToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Create a new order
export const createOrder = async (req, res) => {
  try {
    const {
      customerId,
      garmentType,
      deliveryDate,
      totalPrice,
      advancePaid = 0,
      assignedStaff
    } = req.body;

    // Validate required fields
    if (
      !customerId ||
      !garmentType ||
      !deliveryDate ||
      totalPrice === undefined ||
      !assignedStaff
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required order details"
      });
    }

    // Validate IDs
    if (
      !mongoose.Types.ObjectId.isValid(customerId) ||
      !mongoose.Types.ObjectId.isValid(assignedStaff)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer or staff ID"
      });
    }

    // Validate garment type
    if (!["Blouse", "Kurta", "Shirt"].includes(garmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid garment type"
      });
    }

    // Validate price
    const price = Number(totalPrice);
    const advance = Number(advancePaid);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(advance) ||
      price < 0 ||
      advance < 0 ||
      advance > price
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price or advance payment"
      });
    }

    // Validate delivery date
    const parsedDate = new Date(deliveryDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery date"
      });
    }

    // Check whether customer exists
    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    // Check whether assigned user exists and is staff
    const staff = await User.findOne({
      _id: assignedStaff,
      role: "staff"
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Valid staff member not found"
      });
    }

    // Automatically fetch latest measurements
    const measurementSet = await MeasurementSet.findOne({
      customer: customerId,
      garmentType
    }).sort({ version: -1 });

    if (!measurementSet) {
      return res.status(400).json({
        success: false,
        message: `No saved ${garmentType} measurements found for this customer`
      });
    }

    // Generate order identification and tracking token
    const orderCode = await generateOrderCode();
    const trackingToken = generateTrackingToken();

    // Create order
    const order = await Order.create({
      orderCode,
      customer: customerId,
      garmentType,
      measurementSet: measurementSet._id,
      deliveryDate: parsedDate,
      totalPrice: price,
      advancePaid: advance,
      assignedStaff,
      trackingToken,
      status: "Received"
    });

    const populatedOrder = await Order.findById(order._id)
      .select("+trackingToken")
      .populate("customer", "name phone")
      .populate("measurementSet")
      .populate("assignedStaff", "name email role");

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: populatedOrder
    });

  } catch (error) {
    console.error("Create Order Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Order code or tracking token already exists. Please try again."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create order"
    });
  }
};

// Get all orders
export const getOrders = async (req, res) => {
  try {
    const filter = {};

    // Staff can only see their assigned orders
    if (req.user.role === "staff") {
      filter.assignedStaff = req.user.userId;
    }

    const orders = await Order.find(filter)
      .populate("customer", "name phone")
      .populate("measurementSet")
      .populate("assignedStaff", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error("Get Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
};

// Get a single order
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findById(id)
      .populate("customer", "name phone")
      .populate("measurementSet")
      .populate("assignedStaff", "name email role");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    // Staff can only view their own assigned orders
    if (
      req.user.role === "staff" &&
      order.assignedStaff._id.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only access your assigned orders"
      });
    }

    return res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Get Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order"
    });
  }
};

// Update order details (owner only)
export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const allowedFields = [
      "deliveryDate",
      "totalPrice",
      "advancePaid",
      "assignedStaff"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.deliveryDate !== undefined) {
      const date = new Date(updates.deliveryDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid delivery date"
        });
      }

      updates.deliveryDate = date;
    }

    const newPrice = Number(updates.totalPrice ?? order.totalPrice);
    const newAdvance = Number(updates.advancePaid ?? order.advancePaid);

    if (
      !Number.isFinite(newPrice) ||
      !Number.isFinite(newAdvance) ||
      newPrice < 0 ||
      newAdvance < 0 ||
      newAdvance > newPrice
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price or advance payment"
      });
    }

    if (updates.totalPrice !== undefined) {
      updates.totalPrice = newPrice;
    }

    if (updates.advancePaid !== undefined) {
      updates.advancePaid = newAdvance;
    }

    if (updates.assignedStaff !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(updates.assignedStaff)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff ID"
        });
      }

      const staff = await User.findOne({
        _id: updates.assignedStaff,
        role: "staff"
      });

      if (!staff) {
        return res.status(404).json({
          success: false,
          message: "Valid staff member not found"
        });
      }
    }

    Object.assign(order, updates);
    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate("customer", "name phone")
      .populate("measurementSet")
      .populate("assignedStaff", "name email role");

    return res.status(200).json({
      success: true,
      message: "Order updated successfully",
      order: updatedOrder
    });

  } catch (error) {
    console.error("Update Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order"
    });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const status = req.body.stage || req.body.status;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    if (!orderStages.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    // Staff can only update their assigned orders
    if (
      req.user.role === "staff" &&
      order.assignedStaff.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update your assigned orders"
      });
    }

    // Allow only the next stage
    const currentIndex = orderStages.indexOf(order.status);
    const nextIndex = orderStages.indexOf(status);

    if (nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: "Order status must move to the next stage only"
      });
    }

    order.status = status;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order
    });

  } catch (error) {
    console.error("Update Order Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status"
    });
  }
};


// Regenerate tracking token (owner only)
export const regenerateTrackingToken = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    // Generate a new secure tracking token
    order.trackingToken = generateTrackingToken();

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Tracking token regenerated successfully",
      orderCode: order.orderCode,
      trackingToken: order.trackingToken
    });

  } catch (error) {
    console.error("Regenerate Tracking Token Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to regenerate tracking token"
    });
  }
};

// Public order tracking (no login required)
export const trackOrderPublic = async (req, res) => {
  try {
    const { token } = req.params;

    // Validate tracking token format
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tracking link"
      });
    }

    // Find order using its tracking token
    const order = await Order.findOne({
      trackingToken: token
    }).select(
      "orderCode garmentType status createdAt deliveryDate"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found. Please check your tracking link."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order tracking details fetched successfully",
      order: {
          orderCode: order.orderCode,
          garmentType: order.garmentType,
          stage: order.status,
          createdAt: order.createdAt,
          deliveryDate: order.deliveryDate
        }
    });

  } catch (error) {
    console.error("Public Order Tracking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch tracking details"
    });
  }
};

// Get existing tracking token for PDF generation (owner only)
export const getOrderTrackingToken = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findById(id).select("+trackingToken");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      orderCode: order.orderCode,
      trackingToken: order.trackingToken
    });

  } catch (error) {
    console.error("Get Tracking Token Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve tracking token"
    });
  }
};


export const uploadFabricImage = async (req, res) => {
  try {
    const { id } = req.params;
    const fabricName = req.body.fabricName?.trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    if (!fabricName) {
      return res.status(400).json({
        success: false,
        message: "Please enter the fabric name"
      });
    }

    if (fabricName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Fabric name cannot exceed 100 characters"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a fabric image"
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    let imageUrl;
    let publicId = null;

    if (process.env.NODE_ENV === "production") {
      // Permanent online storage using Cloudinary
      configureCloudinary();

      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "stitchbook/fabrics",
            resource_type: "image"
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        stream.end(req.file.buffer);
      });

      imageUrl = uploadResult.secure_url;
      publicId = uploadResult.public_id;
    } else {
      // Local storage during development
      const uploadDirectory = path.join(
        process.cwd(),
        "uploads",
        "fabrics"
      );

      await fs.mkdir(uploadDirectory, {
        recursive: true
      });

      const extension = path.extname(req.file.originalname).toLowerCase();
      const filename = `${crypto.randomUUID()}${extension}`;

      const filePath = path.join(uploadDirectory, filename);

      await fs.writeFile(filePath, req.file.buffer);

      imageUrl = `/uploads/fabrics/${filename}`;
    }

    // Save fabric details in MongoDB
    order.fabricName = fabricName;
    order.fabricImageUrl = imageUrl;
    order.fabricImagePublicId = publicId;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Fabric details uploaded successfully",
      fabricName: order.fabricName,
      fabricImageUrl: order.fabricImageUrl
    });

  } catch (error) {
    console.error("Fabric Image Upload Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload fabric details"
    });
  }
};
