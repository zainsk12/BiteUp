const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "Owner", default: null },

    // GeoJSON Point — required for $near queries with 2dsphere index
    // coordinates: [longitude, latitude]  (GeoJSON order)
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true,
      },
    },

    // Human-readable address fields
    city: { type: String, required: true },
    address: { type: String, default: "" },

    cuisine: { type: String, required: true },
    rating: { type: Number, default: 4.0, min: 1, max: 5 },
    deliveryTime: { type: String, default: "30-40" },  // "20-30" mins
    minOrder: { type: Number, default: 99 },
    imageKey: { type: String, required: true },        // matches client asset key
    tags: [{ type: String }],
    discount: { type: String, default: "" },
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 2dsphere index enables MongoDB geo queries ($near, $geoWithin, $geoNear)
restaurantSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Restaurant", restaurantSchema);
