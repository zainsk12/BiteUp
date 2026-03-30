const express = require("express");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");

const router = express.Router();

// GET /api/restaurants
// Query params: lat, lng, radius (km, default 50), city, search, cuisine
router.get("/", async (req, res) => {
  try {
    const { lat, lng, radius = 50, city, search, cuisine } = req.query;

    let query = { isOpen: true };
    let restaurants;

    // --- Geo-based query (preferred if lat/lng provided) ---
    if (lat && lng) {
      const radiusInMeters = parseFloat(radius) * 1000;
      query.location = {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radiusInMeters,
        },
      };
    } else if (city) {
      // Fallback: city string match
      query.city = { $regex: new RegExp(`^${city}$`, "i") };
    }

    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [{ name: searchRegex }, { cuisine: searchRegex }, { tags: searchRegex }];
    }

    if (cuisine) {
      query.cuisine = { $regex: new RegExp(cuisine, "i") };
    }

    restaurants = await Restaurant.find(query).select("-__v").lean();

    res.json({ count: restaurants.length, restaurants });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/restaurants/:id
router.get("/:id", async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).select("-__v").lean();
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/restaurants/:id/menu
// Returns menu items grouped by category
router.get("/:id/menu", async (req, res) => {
  try {
    const items = await MenuItem.find({
      restaurant: req.params.id,
      isAvailable: true,
    })
      .select("-__v")
      .lean();

    // Group by category
    const grouped = {};
    items.forEach((item) => {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    });

    const categories = Object.entries(grouped).map(([name, items]) => ({ name, items }));

    res.json({ restaurantId: req.params.id, categories });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
