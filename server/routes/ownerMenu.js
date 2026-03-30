const express = require("express");
const MenuItem = require("../models/MenuItem");
const { authOwner } = require("../middleware/auth");

const router = express.Router();

// All routes require owner auth

// GET /api/owner/menu — get all menu items for owner's restaurant
router.get("/", authOwner, async (req, res) => {
  try {
    const items = await MenuItem.find({ restaurant: req.restaurantId }).lean();
    const grouped = {};
    items.forEach((item) => {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    });
    const categories = Object.entries(grouped).map(([name, items]) => ({ name, items }));
    res.json({ categories, totalItems: items.length });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/owner/menu — add menu item
router.post("/", authOwner, async (req, res) => {
  try {
    const { category, name, description, price, imageKey, isVeg, isBestseller } = req.body;

    if (!category || !name || price === undefined)
      return res.status(400).json({ message: "category, name, and price are required" });

    const item = await MenuItem.create({
      restaurant: req.restaurantId,
      category: category.trim(),
      name: name.trim(),
      description: description || "",
      price: parseFloat(price),
      imageKey: imageKey || "",
      isVeg: isVeg || false,
      isBestseller: isBestseller || false,
    });

    res.status(201).json({ message: "Item added", item });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/owner/menu/:itemId — update menu item
router.put("/:itemId", authOwner, async (req, res) => {
  try {
    const item = await MenuItem.findOne({ _id: req.params.itemId, restaurant: req.restaurantId });
    if (!item) return res.status(404).json({ message: "Item not found" });

    const fields = ["category", "name", "description", "price", "imageKey", "isVeg", "isBestseller", "isAvailable"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) item[f] = req.body[f];
    });
    await item.save();

    res.json({ message: "Item updated", item });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/owner/menu/:itemId
router.delete("/:itemId", authOwner, async (req, res) => {
  try {
    const item = await MenuItem.findOneAndDelete({
      _id: req.params.itemId,
      restaurant: req.restaurantId,
    });
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/owner/menu/:itemId/toggle — toggle availability
router.patch("/:itemId/toggle", authOwner, async (req, res) => {
  try {
    const item = await MenuItem.findOne({ _id: req.params.itemId, restaurant: req.restaurantId });
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.isAvailable = !item.isAvailable;
    await item.save();
    res.json({ message: `Item ${item.isAvailable ? "enabled" : "disabled"}`, item });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
