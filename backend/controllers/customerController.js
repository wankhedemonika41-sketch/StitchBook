
import Customer from "../models/Customer.js";

// 1. Add a new customer
export const addCustomer = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;

    // Validate required fields
    if (!name || !name.trim() || !phone || !phone.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name and phone number are required"
      });
    }

    // Check whether phone number already exists
    const existingCustomer = await Customer.findOne({
      phone: phone.trim()
    });

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: "Customer with this phone number already exists"
      });
    }

    // Create customer
    const customer = await Customer.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || "",
      address: address?.trim() || ""
    });

    return res.status(201).json({
      success: true,
      message: "Customer added successfully",
      customer
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Customer with this phone number already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add customer",
      error: error.message
    });
  }
};


// 2. Get all customers and search customers
export const getCustomers = async (req, res) => {
  try {
    const { search } = req.query;

    let filter = {};

    // Search by customer name or phone
    if (search && search.trim()) {
      const searchValue = search.trim();

      // Escape special regex characters
      const safeSearch = searchValue.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter = {
        $or: [
          { name: { $regex: safeSearch, $options: "i" } },
          { phone: { $regex: safeSearch } }
        ]
      };
    }

    const customers = await Customer.find(filter).sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
      error: error.message
    });
  }
};


// 3. Get a single customer by ID
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    const customer = await Customer.findById(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    return res.status(200).json({
      success: true,
      customer
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer",
      error: error.message
    });
  }
};


// 4. Update customer details
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, address } = req.body;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    // Validate name if provided
    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({
        success: false,
        message: "Customer name cannot be empty"
      });
    }

    // Validate phone if provided
    if (phone !== undefined && (typeof phone !== "string" || !phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Phone number cannot be empty"
      });
    }

    // Build update object using only allowed fields
    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (email !== undefined) updates.email = email.trim();
    if (address !== undefined) updates.address = address.trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const customer = await Customer.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      customer
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Another customer already uses this phone number"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update customer",
      error: error.message
    });
  }
};
