import { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { updateRestaurant } from "../../services/api";
import { toast } from "react-toastify";

export default function OwnerSettings() {
  const { owner, refreshOwner } = useContext(AuthContext);
  const restaurant = owner?.restaurant || {};

  const [form, setForm] = useState({
    name: restaurant.name || "",
    cuisine: restaurant.cuisine || "",
    address: restaurant.address || "",
    deliveryTime: restaurant.deliveryTime || "30-40",
    minOrder: restaurant.minOrder || 99,
    discount: restaurant.discount || "",
    tags: restaurant.tags?.join(", ") || "",
    isOpen: restaurant.isOpen ?? true,
    lat: restaurant.location?.coordinates?.[1] || "",
    lng: restaurant.location?.coordinates?.[0] || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateRestaurant({
        ...form,
        minOrder: parseInt(form.minOrder),
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        lat: form.lat ? parseFloat(form.lat) : undefined,
        lng: form.lng ? parseFloat(form.lng) : undefined,
      });
      await refreshOwner();
      toast.success("Restaurant settings updated!");
    } catch (err) { toast.error(err.response?.data?.message || "Failed to save"); }
    finally { setSaving(false); }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => { setForm((p) => ({ ...p, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) })); toast.success("Location updated"); },
      () => toast.error("Could not detect location")
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Restaurant Settings</h1>
          <p className="text-gray-400 text-sm mt-1">Update your restaurant profile and operational settings</p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Basic Info */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-bold text-gray-800 mb-2">Basic Information</h2>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Restaurant Name</label>
              <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Cuisine Type</label>
              <input value={form.cuisine} onChange={(e) => setForm((p) => ({ ...p, cuisine: e.target.value }))}
                placeholder="e.g. North Indian · Chinese · Desserts"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Street Address</label>
              <input value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
            </div>
          </div>

          {/* Operations */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-bold text-gray-800 mb-2">Operations</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Delivery Time</label>
                <select value={form.deliveryTime} onChange={(e) => setForm((p) => ({ ...p, deliveryTime: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400 bg-white">
                  {["15-20", "20-30", "25-35", "30-40", "40-60"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Min Order (₹)</label>
                <input type="number" min="0" value={form.minOrder} onChange={(e) => setForm((p) => ({ ...p, minOrder: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Current Offer / Discount</label>
              <input value={form.discount} onChange={(e) => setForm((p) => ({ ...p, discount: e.target.value }))}
                placeholder="e.g. 50% OFF up to ₹100, Free Delivery"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Tags (comma-separated)</label>
              <input value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                placeholder="e.g. Bestseller, Trending, New"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="font-semibold text-gray-800 text-sm">Restaurant Status</p>
                <p className="text-xs text-gray-400 mt-0.5">{form.isOpen ? "Accepting orders" : "Not accepting orders"}</p>
              </div>
              <button type="button" onClick={() => setForm((p) => ({ ...p, isOpen: !p.isOpen }))}
                className={`relative w-12 h-6 rounded-full transition-all ${form.isOpen ? "bg-green-500" : "bg-gray-300"}`}>
                <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${form.isOpen ? "left-7" : "left-1"}`} />
              </button>
            </div>
          </div>

          {/* Location */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-bold text-gray-800 mb-2">📍 Location (GPS)</h2>
            <p className="text-xs text-gray-400">Used for location-based restaurant discovery. Customers within 50km radius will see your restaurant.</p>
            <div className="flex gap-3">
              <input value={form.lat} onChange={(e) => setForm((p) => ({ ...p, lat: e.target.value }))} placeholder="Latitude"
                className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              <input value={form.lng} onChange={(e) => setForm((p) => ({ ...p, lng: e.target.value }))} placeholder="Longitude"
                className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              <button type="button" onClick={detectLocation}
                className="px-4 py-2.5 bg-orange-100 text-orange-600 rounded-xl text-sm font-medium hover:bg-orange-200">📍 Detect</button>
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="w-full py-4 rounded-xl font-bold text-white text-base transition-all hover:scale-[1.02] disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>
      </div>
    </div>
  );
}
