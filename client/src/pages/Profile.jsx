import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { LocationContext } from "../context/LocationContext";
import { updateProfile, addAddress, deleteAddress } from "../services/api";
import { toast } from "react-toastify";

export default function Profile() {
  const { user, isLoggedIn, logout, refreshUser } = useContext(AuthContext);
  const { city, availableCities, selectCity, detectLocation, detecting } = useContext(LocationContext);
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [saving, setSaving] = useState(false);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: "Home", line1: "", city: "", pincode: "" });
  const [addingAddr, setAddingAddr] = useState(false);

  if (!isLoggedIn) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-6xl mb-4">👤</div>
        <p className="text-gray-500 mb-4">Please login to view your profile</p>
        <Link to="/login" className="px-6 py-3 rounded-xl font-bold text-white" style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>Login</Link>
      </div>
    </div>
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ name: form.name, phone: form.phone });
      await refreshUser();
      setEditing(false);
      toast.success("Profile updated");
    } catch { toast.error("Failed to update profile"); }
    finally { setSaving(false); }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddr.line1 || !newAddr.city || !newAddr.pincode) return toast.error("Fill all fields");
    setAddingAddr(true);
    try {
      await addAddress(newAddr);
      await refreshUser();
      setNewAddr({ label: "Home", line1: "", city: "", pincode: "" });
      setShowAddrForm(false);
      toast.success("Address added");
    } catch { toast.error("Failed to add address"); }
    finally { setAddingAddr(false); }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await deleteAddress(id);
      await refreshUser();
      toast.success("Address removed");
    } catch { toast.error("Failed to remove address"); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 space-y-5">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-6 text-white flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-orange-100 text-sm">{user.email}</p>
          </div>
        </div>

        {/* Personal Info */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Personal Info</h2>
            {!editing && <button onClick={() => { setEditing(true); setForm({ name: user.name, phone: user.phone || "" }); }}
              className="text-sm text-orange-600 font-medium hover:underline">Edit</button>}
          </div>
          {editing ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 font-medium">Full Name</label>
                <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium">Phone</label>
                <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" placeholder="10-digit mobile number" />
              </div>
              <div className="flex gap-3">
                <button onClick={handleSave} disabled={saving}
                  className="px-5 py-2 rounded-xl font-bold text-white text-sm disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                  {saving ? "Saving..." : "Save"}
                </button>
                <button onClick={() => setEditing(false)} className="px-5 py-2 rounded-xl font-medium text-gray-600 text-sm border border-gray-200 hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Name</span><span className="text-gray-800 font-medium">{user.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Email</span><span className="text-gray-800 font-medium">{user.email}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Phone</span><span className="text-gray-800 font-medium">{user.phone || "Not set"}</span></div>
            </div>
          )}
        </div>

        {/* Location */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-800 mb-4">📍 Delivery Location</h2>
          <p className="text-sm text-gray-500 mb-4">Current: <span className="font-semibold text-orange-600">{city || "Not set"}</span></p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { detectLocation(); }} disabled={detecting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
              {detecting ? "Detecting..." : "🎯 Auto-detect"}
            </button>
            {availableCities.map((c) => (
              <button key={c} onClick={() => selectCity(c)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${city === c ? "border-orange-500 bg-orange-50 text-orange-700" : "border-gray-200 text-gray-600 hover:border-orange-300"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Saved Addresses */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Saved Addresses</h2>
            <button onClick={() => setShowAddrForm(!showAddrForm)} className="text-sm text-orange-600 font-medium hover:underline">+ Add</button>
          </div>
          {showAddrForm && (
            <form onSubmit={handleAddAddress} className="mb-5 p-4 bg-orange-50 rounded-xl space-y-3">
              <select value={newAddr.label} onChange={(e) => setNewAddr((p) => ({ ...p, label: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400 bg-white">
                <option>Home</option><option>Work</option><option>Other</option>
              </select>
              <input placeholder="Street / Area" value={newAddr.line1} onChange={(e) => setNewAddr((p) => ({ ...p, line1: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr((p) => ({ ...p, city: e.target.value }))}
                  className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                <input placeholder="Pincode" value={newAddr.pincode} onChange={(e) => setNewAddr((p) => ({ ...p, pincode: e.target.value }))}
                  className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
              </div>
              <button type="submit" disabled={addingAddr}
                className="px-4 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                {addingAddr ? "Saving..." : "Save Address"}
              </button>
            </form>
          )}
          {user?.addresses?.length === 0 ? (
            <p className="text-sm text-gray-400">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {user.addresses.map((addr) => (
                <div key={addr._id} className="flex items-start justify-between p-3 border border-gray-100 rounded-xl">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{addr.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{addr.line1}, {addr.city} - {addr.pincode}</p>
                  </div>
                  <button onClick={() => handleDeleteAddress(addr._id)} className="text-red-400 hover:text-red-600 text-lg ml-3">🗑</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Logout */}
        <button onClick={() => { logout(); navigate("/"); }}
          className="w-full py-3 rounded-2xl border-2 border-red-200 text-red-600 font-bold hover:bg-red-50 transition-all">
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
