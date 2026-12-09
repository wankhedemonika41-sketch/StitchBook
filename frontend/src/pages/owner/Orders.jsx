
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import Sidebar from "../../components/Sidebar";

const API = "http://localhost:5000/api";

const garmentFields = {
  Blouse: [
    "bust", "waist", "shoulder", "blouseLength",
    "sleeveLength", "armhole", "neckDepth",
    "frontNeckWidth", "backNeckDepth", "underBust",
  ],
  Kurta: [
    "chest", "waist", "hip", "shoulder", "kurtaLength",
    "sleeveLength", "armhole", "neckDepth", "neckWidth", "wrist",
  ],
  Shirt: [
    "chest", "waist", "hip", "shoulder", "shirtLength",
    "sleeveLength", "neck", "sleeveOpening", "cuff", "armhole",
  ],
};

const initialForm = {
  customerId: "",
  garmentType: "Blouse",
  deliveryDate: "",
  totalPrice: "",
  advancePaid: "0",
  assignedStaff: "",
};

const inputClass =
  "w-full rounded-xl border border-[#E8DDD8] bg-white px-4 py-3 text-sm text-[#292426] outline-none transition focus:border-[#642D3A]";

const labelClass =
  "mb-2 block text-sm font-medium text-[#51464A]";

function getArray(response, keys) {
  if (Array.isArray(response.data)) return response.data;

  for (const key of keys) {
    if (Array.isArray(response.data?.[key])) {
      return response.data[key];
    }
  }

  if (Array.isArray(response.data?.data)) {
    return response.data.data;
  }

  return [];
}

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getBalance(order) {
  return Number(order.totalPrice || 0) - Number(order.advancePaid || 0);
}

function formatMeasurementLabel(field) {
  return field
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function Orders() {
  const navigate = useNavigate();

  const token = localStorage.getItem("stitchbookToken");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [orders, setOrders] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [latestMeasurement, setLatestMeasurement] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [measurementLoading, setMeasurementLoading] = useState(false);
  const [generatingSlipId, setGeneratingSlipId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [editingOrder, setEditingOrder] = useState(null);

  const [editForm, setEditForm] = useState({
    deliveryDate: "",
    totalPrice: "",
    advancePaid: "",
    assignedStaff: "",
  });

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [customerResponse, staffResponse, orderResponse] =
        await Promise.all([
          axios.get(`${API}/customers`, { headers }),
          axios.get(`${API}/staff`, { headers }),
          axios.get(`${API}/orders`, { headers }),
        ]);

      setCustomers(getArray(customerResponse, ["customers"]));
      setStaff(getArray(staffResponse, ["staff"]));
      setOrders(getArray(orderResponse, ["orders"]));
    } catch (err) {
      console.error("Orders page error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("stitchbookToken");
        localStorage.removeItem("stitchbookUser");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load order information."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/orders`, {
        headers,
      });

      setOrders(getArray(response, ["orders"]));
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError(
        err.response?.data?.message || "Unable to refresh orders."
      );
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCustomerChange = (e) => {
    const customerId = e.target.value;

    setForm((previous) => ({
      ...previous,
      customerId,
    }));

    setLatestMeasurement(null);
  };

  const fetchLatestMeasurement = async () => {
    if (!form.customerId || !form.garmentType) {
      setLatestMeasurement(null);
      return;
    }

    try {
      setMeasurementLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/customers/${form.customerId}/measurements/latest/${form.garmentType}`,
        { headers }
      );

      const data = response.data;

      const measurement =
        data.measurementSet ||
        data.measurement ||
        data.data?.measurementSet ||
        data.data?.measurement ||
        data.data ||
        data;

      setLatestMeasurement(measurement);
    } catch (err) {
      setLatestMeasurement(null);

      setError(
        err.response?.data?.message ||
          `No saved ${form.garmentType} measurements found for this customer.`
      );
    } finally {
      setMeasurementLoading(false);
    }
  };

  useEffect(() => {
    if (!form.customerId) {
      setLatestMeasurement(null);
      return;
    }

    fetchLatestMeasurement();
  }, [form.customerId, form.garmentType]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!latestMeasurement) {
      setError(
        "Latest measurements are required before creating an order."
      );
      return;
    }

    if (Number(form.advancePaid) > Number(form.totalPrice)) {
      setError("Advance payment cannot exceed the total price.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        customerId: form.customerId,
        garmentType: form.garmentType,
        deliveryDate: form.deliveryDate,
        totalPrice: Number(form.totalPrice),
        advancePaid: Number(form.advancePaid),
        assignedStaff: form.assignedStaff,
      };

      const response = await axios.post(
        `${API}/orders`,
        payload,
        { headers }
      );

      setSuccess(
        response.data.message || "Order created successfully."
      );

      setForm(initialForm);
      setLatestMeasurement(null);

      await fetchOrders();
    } catch (err) {
      console.error("Create order error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to create order. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Generate PDF order slip with QR code
  const handleDownloadSlip = async (order) => {
    setError("");
    setSuccess("");

    try {
      setGeneratingSlipId(order._id);

      // Retrieve the existing tracking token.
      // This endpoint must be owner-only.
      const tokenResponse = await axios.get(
        `${API}/orders/${order._id}/tracking-token`,
        { headers }
      );

      const trackingToken = tokenResponse.data?.trackingToken;

      if (!trackingToken) {
        throw new Error("Tracking token was not returned by the server.");
      }

      // Build the public tracking URL.
      const frontendBaseUrl = (
        import.meta.env.VITE_FRONTEND_URL || window.location.origin
      ).replace(/\/+$/, "");

      const trackingUrl = `${frontendBaseUrl}/track/${trackingToken}`;

      // Generate QR code.
      const qrCodeImage = await QRCode.toDataURL(trackingUrl, {
        width: 300,
        margin: 2,
        errorCorrectionLevel: "M",
      });

      // Create A5 PDF.
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a5",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 15;
      const contentWidth = pageWidth - margin * 2;

      let y = 17;

      // Header
      doc.setTextColor(100, 45, 58);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("StitchBook", margin, y);

      y += 7;

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(120, 100, 103);
      doc.text("TAILORING ORDER SLIP", margin, y);

      y += 7;

      doc.setDrawColor(217, 198, 193);
      doc.line(margin, y, pageWidth - margin, y);

      y += 10;

      // Order code
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(100, 45, 58);
      doc.text("Order Details", margin, y);

      y += 7;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(41, 36, 38);

      const addDetail = (label, value) => {
        doc.setFont("helvetica", "bold");
        doc.text(`${label}:`, margin, y);

        doc.setFont("helvetica", "normal");

        const labelWidth = 35;
        const lines = doc.splitTextToSize(
          String(value ?? "Not available"),
          contentWidth - labelWidth
        );

        doc.text(lines, margin + labelWidth, y);

        y += Math.max(6, lines.length * 4.5);
      };

      addDetail("Order Code", order.orderCode);
      addDetail("Customer", order.customer?.name || "Customer");
      addDetail("Phone", order.customer?.phone || "Not available");
      addDetail("Garment", order.garmentType);
      addDetail("Current Stage", order.status);
      addDetail("Order Date", formatDate(order.createdAt));
      addDetail("Delivery Date", formatDate(order.deliveryDate));
      addDetail("Assigned Staff", order.assignedStaff?.name || "Not assigned");

      y += 2;

      // Measurement details
      doc.setDrawColor(217, 198, 193);
      doc.line(margin, y, pageWidth - margin, y);

      y += 8;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(100, 45, 58);
      doc.text("Measurements", margin, y);

      y += 7;

      const measurements =
        order.measurementSet?.measurements || {};

      const measurementEntries = Object.entries(measurements);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(41, 36, 38);

      if (measurementEntries.length > 0) {
        measurementEntries.forEach(([field, value]) => {
          const label = formatMeasurementLabel(field);

          doc.text(`${label}:`, margin, y);
          doc.text(`${value} in`, margin + 55, y);

          y += 5;
        });
      } else {
        doc.text("No measurement details available.", margin, y);
        y += 6;
      }

      y += 3;

      // Payment details
      doc.setDrawColor(217, 198, 193);
      doc.line(margin, y, pageWidth - margin, y);

      y += 8;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(100, 45, 58);
      doc.text("Payment Details", margin, y);

      y += 7;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(41, 36, 38);

      addDetail(
        "Total Price",
        `Rs. ${Number(order.totalPrice || 0).toLocaleString("en-IN")}`
      );

      addDetail(
        "Advance Paid",
        `Rs. ${Number(order.advancePaid || 0).toLocaleString("en-IN")}`
      );

      addDetail(
        "Balance Due",
        `Rs. ${getBalance(order).toLocaleString("en-IN")}`
      );

      // QR code section
      y += 3;

      const qrSize = 38;
      const qrX = (pageWidth - qrSize) / 2;

      // If the QR section would exceed the page, add another page.
      if (y + qrSize + 20 > doc.internal.pageSize.getHeight() - 10) {
        doc.addPage();
        y = 20;
      }

      doc.addImage(
        qrCodeImage,
        "PNG",
        qrX,
        y,
        qrSize,
        qrSize
      );

      y += qrSize + 6;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(100, 45, 58);
      doc.text(
        "Scan QR code to track your order",
        pageWidth / 2,
        y,
        { align: "center" }
      );

      y += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 100, 103);
      doc.text(
        "Track your order status online using this QR code.",
        pageWidth / 2,
        y,
        { align: "center" }
      );

      // Download PDF.
      doc.save(`${order.orderCode}-slip.pdf`);

      setSuccess(`PDF slip downloaded for ${order.orderCode}.`);
    } catch (err) {
      console.error("PDF generation error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to generate the PDF order slip."
      );
    } finally {
      setGeneratingSlipId(null);
    }
  };

  const openEditModal = (order) => {
    setEditingOrder(order);

    setEditForm({
      deliveryDate: order.deliveryDate
        ? new Date(order.deliveryDate).toISOString().split("T")[0]
        : "",
      totalPrice: order.totalPrice ?? "",
      advancePaid: order.advancePaid ?? 0,
      assignedStaff:
        order.assignedStaff?._id || order.assignedStaff || "",
    });
  };

  const handleEditOrder = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (Number(editForm.advancePaid) > Number(editForm.totalPrice)) {
      setError("Advance payment cannot exceed the total price.");
      return;
    }

    try {
      setSaving(true);

      await axios.put(
        `${API}/orders/${editingOrder._id}`,
        {
          deliveryDate: editForm.deliveryDate,
          totalPrice: Number(editForm.totalPrice),
          advancePaid: Number(editForm.advancePaid),
          assignedStaff: editForm.assignedStaff,
        },
        { headers }
      );

      setSuccess("Order details updated successfully.");
      setEditingOrder(null);

      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update order details."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const customerName = order.customer?.name || "";
    const orderCode = order.orderCode || "";
    const status = order.status || "";

    const matchesSearch =
      customerName.toLowerCase().includes(search.toLowerCase()) ||
      orderCode.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeOrders = orders.filter(
    (order) => order.status !== "Delivered"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const totalBalance = orders.reduce(
    (sum, order) => sum + getBalance(order),
    0
  );

  const measurementValues =
    latestMeasurement?.measurements || {};

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">
      <Sidebar role="owner" />

      <main className="min-w-0 flex-1 px-5 py-8 md:px-9 lg:px-12">

        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[#9B747A]">
              ORDER MANAGEMENT
            </p>

            <h2 className="font-serif text-4xl text-[#642D3A]">
              Orders
            </h2>

            <p className="mt-2 text-sm text-[#817478]">
              Create orders and keep every garment on track.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="rounded-xl border border-[#D9C6C1] px-5 py-3 text-sm font-medium text-[#642D3A] transition hover:bg-[#F0E5E2]"
          >
            Refresh orders
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total orders", value: orders.length },
            { label: "Active orders", value: activeOrders },
            { label: "Delivered orders", value: deliveredOrders },
            {
              label: "Outstanding balance",
              value: `₹${totalBalance.toLocaleString("en-IN")}`,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E9DED9] bg-white p-5"
            >
              <p className="text-sm text-[#887B7D]">{item.label}</p>

              <h3 className="mt-3 font-serif text-3xl text-[#642D3A]">
                {item.value}
              </h3>
            </div>
          ))}
        </div>

        {/* Create Order */}
        <section className="mb-10 rounded-2xl border border-[#E9DED9] bg-white p-5 shadow-sm md:p-7">
          <div className="mb-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#A47B80]">
              NEW ORDER
            </p>

            <h3 className="mt-2 font-serif text-2xl text-[#642D3A]">
              Create a new order
            </h3>

            <p className="mt-1 text-sm text-[#887B7D]">
              Select a customer and garment to view their latest measurements.
            </p>
          </div>

          <form onSubmit={handleCreateOrder}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

              <div>
                <label className={labelClass}>Select customer</label>

                <select
                  name="customerId"
                  value={form.customerId}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  required
                >
                  <option value="">Choose customer</option>

                  {customers.map((customer) => (
                    <option key={customer._id} value={customer._id}>
                      {customer.name} - {customer.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Garment type</label>

                <select
                  name="garmentType"
                  value={form.garmentType}
                  onChange={handleFormChange}
                  className={inputClass}
                  required
                >
                  <option value="Blouse">Blouse</option>
                  <option value="Kurta">Kurta</option>
                  <option value="Shirt">Shirt</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Assign staff</label>

                <select
                  name="assignedStaff"
                  value={form.assignedStaff}
                  onChange={handleFormChange}
                  className={inputClass}
                  required
                >
                  <option value="">Choose staff member</option>

                  {staff.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Delivery date</label>

                <input
                  type="date"
                  name="deliveryDate"
                  value={form.deliveryDate}
                  onChange={handleFormChange}
                  min={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Total price (₹)</label>

                <input
                  type="number"
                  name="totalPrice"
                  min="0"
                  step="1"
                  value={form.totalPrice}
                  onChange={handleFormChange}
                  placeholder="Enter total price"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Advance payment (₹)</label>

                <input
                  type="number"
                  name="advancePaid"
                  min="0"
                  step="1"
                  value={form.advancePaid}
                  onChange={handleFormChange}
                  placeholder="Enter advance"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Latest Measurement Preview */}
            <div className="mt-7 rounded-2xl border border-[#E8D9D5] bg-[#FBF8F5] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-[#A47B80]">
                    MEASUREMENT PREVIEW
                  </p>

                  <h4 className="mt-1 font-serif text-xl text-[#642D3A]">
                    Latest {form.garmentType} measurements
                  </h4>
                </div>

                {latestMeasurement && (
                  <span className="rounded-full bg-[#E7D3CE] px-3 py-1 text-xs font-medium text-[#642D3A]">
                    Version {latestMeasurement.version || "Latest"}
                  </span>
                )}
              </div>

              {!form.customerId ? (
                <p className="text-sm text-[#887B7D]">
                  Select a customer to view saved measurements.
                </p>
              ) : measurementLoading ? (
                <p className="text-sm text-[#887B7D]">
                  Loading latest measurements...
                </p>
              ) : latestMeasurement ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {garmentFields[form.garmentType].map((field) => (
                    <div
                      key={field}
                      className="rounded-xl border border-[#EEE3DF] bg-white p-3"
                    >
                      <p className="text-xs capitalize text-[#887B7D]">
                        {field.replace(/([A-Z])/g, " $1")}
                      </p>

                      <p className="mt-1 font-semibold text-[#642D3A]">
                        {measurementValues[field] ?? "—"} in
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#9B5555]">
                  No saved measurements found for this customer and garment.
                  Save measurements before creating this order.
                </p>
              )}
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-[#EEE5E1] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#887B7D]">
                New orders automatically start at Received.
              </p>

              <button
                type="submit"
                disabled={saving || !latestMeasurement || measurementLoading}
                className="rounded-xl bg-[#642D3A] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#4F202C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Creating order..." : "Create order"}
              </button>
            </div>
          </form>
        </section>

        {/* Orders Table */}
        <section className="rounded-2xl border border-[#E9DED9] bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#A47B80]">
              ORDER RECORDS
            </p>

            <h3 className="mt-2 font-serif text-2xl text-[#642D3A]">
              All orders
            </h3>
          </div>

          {/* Search and Filter */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              placeholder="Search by customer or order code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputClass} flex-1`}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${inputClass} sm:w-52`}
            >
              <option value="All">All stages</option>
              <option value="Received">Received</option>
              <option value="Cutting">Cutting</option>
              <option value="Stitching">Stitching</option>
              <option value="Ready">Ready</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-[#887B7D]">
              Loading orders...
            </p>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-xl bg-[#FBF8F5] px-5 py-12 text-center">
              <h4 className="font-serif text-xl text-[#642D3A]">
                No orders found
              </h4>

              <p className="mt-2 text-sm text-[#887B7D]">
                Create a new order or change your search.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead>
                  <tr className="border-b border-[#E9DED9] text-xs uppercase tracking-wider text-[#887B7D]">
                    <th className="px-4 py-4 font-medium">Order</th>
                    <th className="px-4 py-4 font-medium">Customer</th>
                    <th className="px-4 py-4 font-medium">Garment</th>
                    <th className="px-4 py-4 font-medium">Delivery</th>
                    <th className="px-4 py-4 font-medium">Staff</th>
                    <th className="px-4 py-4 font-medium">Total</th>
                    <th className="px-4 py-4 font-medium">Balance</th>
                    <th className="px-4 py-4 font-medium">Stage</th>
                    <th className="px-4 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-b border-[#F0E9E5] text-sm last:border-0 hover:bg-[#FBF8F5]"
                    >
                      <td className="px-4 py-5 font-medium text-[#642D3A]">
                        {order.orderCode}
                      </td>

                      <td className="px-4 py-5">
                        <p className="font-medium text-[#292426]">
                          {order.customer?.name || "Customer"}
                        </p>

                        <p className="mt-1 text-xs text-[#887B7D]">
                          {order.customer?.phone || ""}
                        </p>
                      </td>

                      <td className="px-4 py-5">{order.garmentType}</td>

                      <td className="px-4 py-5 whitespace-nowrap">
                        {formatDate(order.deliveryDate)}
                      </td>

                      <td className="px-4 py-5">
                        {order.assignedStaff?.name || "Not assigned"}
                      </td>

                      <td className="px-4 py-5 whitespace-nowrap">
                        ₹{Number(order.totalPrice || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="px-4 py-5 whitespace-nowrap font-medium text-[#642D3A]">
                        ₹{getBalance(order).toLocaleString("en-IN")}
                      </td>

                      <td className="px-4 py-5">
                        <span className="inline-block whitespace-nowrap rounded-full bg-[#F0E5E2] px-3 py-1.5 text-xs font-medium text-[#642D3A]">
                          {order.status}
                        </span>
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => openEditModal(order)}
                            className="font-medium text-[#8B5360] underline underline-offset-4 hover:text-[#642D3A]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDownloadSlip(order)}
                            disabled={generatingSlipId === order._id}
                            className="whitespace-nowrap font-medium text-[#642D3A] underline underline-offset-4 hover:text-[#8B5360] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {generatingSlipId === order._id
                              ? "Generating..."
                              : "Download PDF"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Edit Order Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#292426]/50 p-4">
          <div className="my-6 w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl md:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#A47B80]">
                  UPDATE ORDER
                </p>

                <h3 className="mt-2 font-serif text-2xl text-[#642D3A]">
                  Edit order details
                </h3>

                <p className="mt-1 text-sm text-[#887B7D]">
                  {editingOrder.orderCode}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="text-sm text-[#887B7D] hover:text-[#642D3A]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleEditOrder} className="space-y-5">
              <div>
                <label className={labelClass}>Delivery date</label>

                <input
                  type="date"
                  value={editForm.deliveryDate}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      deliveryDate: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Total price (₹)</label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.totalPrice}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      totalPrice: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Advance payment (₹)</label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.advancePaid}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      advancePaid: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Assigned staff</label>

                <select
                  value={editForm.assignedStaff}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      assignedStaff: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                >
                  <option value="">Choose staff member</option>

                  {staff.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="rounded-xl border border-[#D9C6C1] px-6 py-3 text-sm text-[#642D3A]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#642D3A] px-6 py-3 text-sm font-medium text-white hover:bg-[#4F202C] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
