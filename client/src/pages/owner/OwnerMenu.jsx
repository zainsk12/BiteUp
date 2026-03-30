import { useState, useEffect } from "react";
import { getOwnerMenu, addMenuItem, updateMenuItem, deleteMenuItem, toggleMenuItemAvailability } from "../../services/api";
import { itemImages } from "../../data/imageMap";
import { toast } from "react-toastify";

const BLANK_ITEM = { category: "", name: "", description: "", price: "", imageKey: "", isVeg: false, isBestseller: false };

export default function OwnerMenu() {
  const [categories, setCategories] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(BLANK_ITEM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchMenu = async () => {
    try {
      const { data } = await getOwnerMenu();
      setCategories(data.categories);
      setTotalItems(data.totalItems);
    } catch { toast.error("Failed to load menu"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMenu(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.category || !form.name || !form.price) return toast.error("Category, name and price are required");
    setSaving(true);
    try {
      if (editingItem) {
        await updateMenuItem(editingItem, { ...form, price: parseFloat(form.price) });
        toast.success("Item updated");
      } else {
        await addMenuItem({ ...form, price: parseFloat(form.price) });
        toast.success("Item added");
      }
      setShowForm(false); setEditingItem(null); setForm(BLANK_ITEM);
      fetchMenu();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to save"); }
    finally { setSaving(false); }
  };

  const handleEdit = (item) => {
    setEditingItem(item._id);
    setForm({ category: item.category, name: item.name, description: item.description || "", price: item.price, imageKey: item.imageKey || "", isVeg: item.isVeg, isBestseller: item.isBestseller });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (itemId) => {
    if (!confirm("Delete this item?")) return;
    setDeletingId(itemId);
    try {
      await deleteMenuItem(itemId);
      toast.success("Item deleted");
      fetchMenu();
    } catch { toast.error("Failed to delete"); }
    finally { setDeletingId(null); }
  };

  const handleToggle = async (itemId) => {
    try {
      await toggleMenuItemAvailability(itemId);
      fetchMenu();
    } catch { toast.error("Failed to toggle"); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Menu Management</h1>
            <p className="text-gray-400 text-sm mt-1">{totalItems} items across {categories.length} categories</p>
          </div>
          <button onClick={() => { setShowForm(!showForm); setEditingItem(null); setForm(BLANK_ITEM); }}
            className="px-5 py-2.5 rounded-xl font-bold text-white text-sm"
            style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
            {showForm ? "✕ Cancel" : "+ Add Item"}
          </button>
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-orange-200 shadow-lg p-6 mb-6">
            <h3 className="font-bold text-gray-800 mb-5">{editingItem ? "Edit Item" : "Add New Item"}</h3>
            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Category *</label>
                <input value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  placeholder="e.g. Starters, Curries, Drinks"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Item Name *</label>
                <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Butter Chicken"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Description</label>
                <input value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Short description of the item"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Price (₹) *</label>
                <input type="number" min="0" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="e.g. 249"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Image Key</label>
                <input value={form.imageKey} onChange={(e) => setForm((p) => ({ ...p, imageKey: e.target.value }))}
                  placeholder="e.g. butter-chicken"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                {form.imageKey && itemImages[form.imageKey] && (
                  <img src={itemImages[form.imageKey]} className="mt-2 h-12 w-12 object-cover rounded-lg" />
                )}
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isVeg} onChange={(e) => setForm((p) => ({ ...p, isVeg: e.target.checked }))} className="w-4 h-4 accent-green-600" />
                  <span className="text-sm font-medium text-gray-700">🥗 Vegetarian</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isBestseller} onChange={(e) => setForm((p) => ({ ...p, isBestseller: e.target.checked }))} className="w-4 h-4 accent-orange-500" />
                  <span className="text-sm font-medium text-gray-700">⭐ Bestseller</span>
                </label>
              </div>
              <div className="sm:col-span-2 flex gap-3">
                <button type="submit" disabled={saving}
                  className="px-6 py-2.5 rounded-xl font-bold text-white text-sm disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                  {saving ? "Saving..." : editingItem ? "Update Item" : "Add Item"}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditingItem(null); setForm(BLANK_ITEM); }}
                  className="px-6 py-2.5 rounded-xl font-medium text-gray-600 text-sm border border-gray-200 hover:bg-gray-50">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Menu List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-32 animate-pulse" />)}
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="text-5xl mb-3">🍽️</div>
            <p className="text-gray-500 font-medium">No menu items yet</p>
            <p className="text-gray-400 text-sm mt-1">Click "Add Item" to build your menu</p>
          </div>
        ) : (
          <div className="space-y-6">
            {categories.map((cat) => (
              <div key={cat.name} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800">{cat.name} <span className="text-gray-400 text-sm font-normal">({cat.items.length})</span></h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {cat.items.map((item) => (
                    <div key={item._id} className={`flex items-center gap-4 p-4 transition-all ${!item.isAvailable ? "opacity-50" : ""}`}>
                      {itemImages[item.imageKey] ? (
                        <img src={itemImages[item.imageKey]} alt={item.name} className="w-14 h-12 object-cover rounded-xl flex-shrink-0" />
                      ) : (
                        <div className="w-14 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🍽️</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`w-3 h-3 rounded-sm border-2 flex items-center justify-center flex-shrink-0 ${item.isVeg ? "border-green-600" : "border-red-600"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? "bg-green-600" : "bg-red-600"}`} />
                          </span>
                          <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                          {item.isBestseller && <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full font-medium">⭐</span>}
                          {!item.isAvailable && <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium">Unavailable</span>}
                        </div>
                        <p className="text-xs text-gray-400 truncate mt-0.5">{item.description}</p>
                      </div>
                      <p className="font-bold text-gray-800 flex-shrink-0">₹{item.price}</p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => handleToggle(item._id)} title={item.isAvailable ? "Mark unavailable" : "Mark available"}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${item.isAvailable ? "bg-green-50 text-green-600 hover:bg-green-100" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}>
                          {item.isAvailable ? "✓" : "✗"}
                        </button>
                        <button onClick={() => handleEdit(item)}
                          className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center text-sm">✏️</button>
                        <button onClick={() => handleDelete(item._id)} disabled={deletingId === item._id}
                          className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center text-sm disabled:opacity-40">🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
