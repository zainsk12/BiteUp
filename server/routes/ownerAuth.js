const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Owner = require("../models/Owner");
const Restaurant = require("../models/Restaurant");
const { authOwner } = require("../middleware/auth");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "biteup_secret_key";

const signOwnerToken = (owner) =>
  jwt.sign(
    { id: owner._id, role: "owner", restaurantId: owner.restaurant },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

// POST /api/owner/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, restaurantName, cuisine, city, address, lat, lng } =
      req.body;

    if (!name || !email || !password || !restaurantName || !cuisine || !city || !lat || !lng)
      return res.status(400).json({
        message: "name, email, password, restaurantName, cuisine, city, lat, lng are required",
      });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
      return res.status(400).json({ message: "Invalid email format" });

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    if (!passwordRegex.test(password))
      return res.status(400).json({
        message: "Password must be 8+ chars with uppercase, lowercase, number & special character",
      });

    const existing = await Owner.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 12);

    // Create restaurant first
    const restaurant = await Restaurant.create({
      name: restaurantName,
      cuisine,
      city,
      address: address || "",
      imageKey: "default-restaurant",
      location: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
      tags: [],
      discount: "",
    });

    // Create owner linked to restaurant
    const owner = await Owner.create({
      name,
      email,
      password: hashed,
      phone: phone || "",
      restaurant: restaurant._id,
    });

    // Set restaurant owner back-ref
    restaurant.owner = owner._id;
    await restaurant.save();

    const token = signOwnerToken(owner);

    res.status(201).json({
      message: "Owner account created",
      token,
      owner: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        restaurant: {
          id: restaurant._id,
          name: restaurant.name,
          cuisine: restaurant.cuisine,
          city: restaurant.city,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/owner/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const owner = await Owner.findOne({ email }).populate("restaurant", "-owner");
    if (!owner) return res.status(404).json({ message: "No owner account with this email" });

    const match = await bcrypt.compare(password, owner.password);
    if (!match) return res.status(401).json({ message: "Incorrect password" });

    const token = signOwnerToken(owner);

    res.json({
      message: "Login successful",
      token,
      owner: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        phone: owner.phone,
        restaurant: owner.restaurant,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/owner/me
router.get("/me", authOwner, async (req, res) => {
  try {
    const owner = await Owner.findById(req.ownerId)
      .select("-password")
      .populate("restaurant");
    if (!owner) return res.status(404).json({ message: "Owner not found" });
    res.json(owner);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/owner/restaurant — update restaurant profile
router.put("/restaurant", authOwner, async (req, res) => {
  try {
    const { name, cuisine, address, deliveryTime, minOrder, tags, discount, isOpen, lat, lng } =
      req.body;

    const update = {};
    if (name) update.name = name;
    if (cuisine) update.cuisine = cuisine;
    if (address !== undefined) update.address = address;
    if (deliveryTime) update.deliveryTime = deliveryTime;
    if (minOrder !== undefined) update.minOrder = minOrder;
    if (tags) update.tags = tags;
    if (discount !== undefined) update.discount = discount;
    if (isOpen !== undefined) update.isOpen = isOpen;
    if (lat && lng) {
      update.location = { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] };
    }

    const restaurant = await Restaurant.findByIdAndUpdate(req.restaurantId, update, { new: true });
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });

    res.json({ message: "Restaurant updated", restaurant });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
