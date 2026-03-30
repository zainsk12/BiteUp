const express = require("express");
const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");
const { authUser, authOwner } = require("../middleware/auth");

const router = express.Router();

// ─── CUSTOMER ROUTES ──────────────────────────────────────────────────────────

// POST /api/orders — place a new order
router.post("/", authUser, async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, paymentMethod } = req.body;

    if (!restaurantId || !items?.length || !deliveryAddress)
      return res.status(400).json({ message: "restaurantId, items, and deliveryAddress are required" });

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    if (!restaurant.isOpen) return res.status(400).json({ message: "Restaurant is currently closed" });

    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const deliveryFee = 40;
    const taxes = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + taxes;

    const order = await Order.create({
      user: req.userId,
      restaurant: restaurantId,
      restaurantName: restaurant.name,
      items,
      deliveryAddress,
      subtotal,
      deliveryFee,
      taxes,
      total,
      paymentMethod: paymentMethod || "Cash on Delivery",
      statusHistory: [{ status: "Pending", note: "Order placed by customer" }],
    });

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/orders/mine — get current user's orders
router.get("/mine", authUser, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/orders/:id — get single order (must belong to user)
router.get("/:id", authUser, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ─── OWNER ROUTES ─────────────────────────────────────────────────────────────

// GET /api/orders/restaurant/all — owner gets all orders for their restaurant
router.get("/restaurant/all", authOwner, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = { restaurant: req.restaurantId };
    if (status) query.status = status;

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate("user", "name email phone")
      .lean();

    res.json({ total, page: parseInt(page), orders });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/orders/restaurant/stats — owner dashboard stats
router.get("/restaurant/stats", authOwner, async (req, res) => {
  try {
    const rId = req.restaurantId;

    const [total, pending, preparing, delivered, todayRevenue] = await Promise.all([
      Order.countDocuments({ restaurant: rId }),
      Order.countDocuments({ restaurant: rId, status: "Pending" }),
      Order.countDocuments({ restaurant: rId, status: { $in: ["Accepted", "Preparing", "Out for Delivery"] } }),
      Order.countDocuments({ restaurant: rId, status: "Delivered" }),
      Order.aggregate([
        {
          $match: {
            restaurant: rId,
            status: "Delivered",
            createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
          },
        },
        { $group: { _id: null, revenue: { $sum: "$total" } } },
      ]),
    ]);

    res.json({
      total,
      pending,
      active: preparing,
      delivered,
      todayRevenue: todayRevenue[0]?.revenue || 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/orders/restaurant/:orderId/status — owner updates order status
router.patch("/restaurant/:orderId/status", authOwner, async (req, res) => {
  try {
    const { status, note } = req.body;

    const validStatuses = ["Accepted", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });

    const order = await Order.findOne({ _id: req.params.orderId, restaurant: req.restaurantId });
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    order.statusHistory.push({ status, changedAt: new Date(), note: note || "" });
    await order.save();

    res.json({ message: `Order status updated to ${status}`, order });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
