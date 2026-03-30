import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { itemImages } from "../data/imageMap";
import { placeOrder, addAddress } from "../services/api";
import { toast } from "react-toastify";

export default function Cart() {
  const { cart, addToCart, removeFromCart, clearCart, cartRestaurantId, cartRestaurantName } = useContext(CartContext);
  const { user, isLoggedIn, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [selectedAddr, setSelectedAddr] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: "Home", line1: "", city: "", pincode: "" });
  const [placing, setPlacing] = useState(false);
  const [addingAddr, setAddingAddr] = useState(false);

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = subtotal > 0 ? 40 : 0;
  const taxes = Math.round(subtotal * 0.05);
  const total = subtotal + delivery + taxes;

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddr.line1 || !newAddr.city || !newAddr.pincode) return toast.error("Fill all address fields");
    setAddingAddr(true);
    try {
      await addAddress(newAddr);
      await refreshUser();
      setShowAddForm(false);
      setNewAddr({ label: "Home", line1: "", city: "", pincode: "" });
      toast.success("Address saved");
    } catch { toast.error("Failed to save address"); }
    finally { setAddingAddr(false); }
  };

  const handlePlaceOrder = async () => {
    if (!isLoggedIn) return navigate("/login");
    if (selectedAddr === null) return toast.error("Select a delivery address");
    if (!cartRestaurantId) return toast.error("Cart error, please refresh");
    setPlacing(true);
    try {
      const addr = user.addresses[selectedAddr];
      const items = cart.map((i) => ({ menuItem: i.id, name: i.name, price: i.price, qty: i.qty, imageKey: i.imageKey || "", isVeg: i.isVeg || false }));
      await placeOrder({ restaurantId: cartRestaurantId, items, deliveryAddress: addr });
      clearCart();
      toast.success("🎉 Order placed successfully!");
      navigate("/orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally { setPlacing(false); }
  };

  if (cart.length === 0) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-7xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
        <p className="text-gray-400 mb-6">Add some delicious items from a restaurant</p>
        <Link to="/" className="px-6 py-3 rounded-xl font-bold text-white" style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
          Browse Restaurants
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">🛒 Your Cart</h2>
              <span className="text-sm text-orange-600 font-medium">From: {cartRestaurantName}</span>
            </div>
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
                  {itemImages[item.imageKey] && (
                    <img src={itemImages[item.imageKey]} alt={item.name} className="w-16 h-14 object-cover rounded-xl flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-1 mb-0.5">
                      <span className={`w-3 h-3 rounded-sm border flex items-center justify-center ${item.isVeg ? "border-green-600" : "border-red-600"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? "bg-green-600" : "bg-red-600"}`} />
                      </span>
                      <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                    </div>
                    <p className="text-orange-600 font-bold">₹{item.price * item.qty}</p>
                  </div>
                  <div className="flex items-center gap-2 bg-orange-50 rounded-xl px-3 py-1.5">
                    <button onClick={() => removeFromCart(item.id)} className="text-orange-600 font-bold text-lg leading-none">−</button>
                    <span className="font-bold text-gray-800 w-5 text-center">{item.qty}</span>
                    <button onClick={() => addToCart(item, cartRestaurantId, cartRestaurantName)} className="text-orange-600 font-bold text-lg leading-none">+</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">📍 Delivery Address</h3>
            {!isLoggedIn ? (
              <p className="text-gray-500 text-sm">Please <Link to="/login" className="text-orange-600 font-medium">login</Link> to select a delivery address.</p>
            ) : (
              <>
                {user?.addresses?.length > 0 ? (
                  <div className="space-y-3 mb-4">
                    {user.addresses.map((addr, i) => (
                      <label key={addr._id || i} className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedAddr === i ? "border-orange-500 bg-orange-50" : "border-gray-200 hover:border-orange-300"}`}>
                        <input type="radio" name="address" checked={selectedAddr === i} onChange={() => setSelectedAddr(i)} className="mt-1" />
                        <div>
                          <p className="font-semibold text-gray-800">{addr.label}</p>
                          <p className="text-sm text-gray-500">{addr.line1}, {addr.city} - {addr.pincode}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm mb-3">No saved addresses. Add one below.</p>
                )}
                <button onClick={() => setShowAddForm(!showAddForm)}
                  className="text-sm text-orange-600 font-medium hover:underline">+ Add new address</button>
                {showAddForm && (
                  <form onSubmit={handleAddAddress} className="mt-4 space-y-3">
                    <select value={newAddr.label} onChange={(e) => setNewAddr((p) => ({ ...p, label: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400">
                      <option>Home</option><option>Work</option><option>Other</option>
                    </select>
                    <input placeholder="Address Line 1" value={newAddr.line1} onChange={(e) => setNewAddr((p) => ({ ...p, line1: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                    <div className="grid grid-cols-2 gap-3">
                      <input placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr((p) => ({ ...p, city: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                      <input placeholder="Pincode" value={newAddr.pincode} onChange={(e) => setNewAddr((p) => ({ ...p, pincode: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                    </div>
                    <button type="submit" disabled={addingAddr}
                      className="px-4 py-2 bg-orange-100 text-orange-700 rounded-xl text-sm font-medium hover:bg-orange-200 disabled:opacity-60">
                      {addingAddr ? "Saving..." : "Save Address"}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between text-gray-600"><span>Delivery Fee</span><span>₹{delivery}</span></div>
              <div className="flex justify-between text-gray-600"><span>Taxes & Charges</span><span>₹{taxes}</span></div>
              <div className="border-t pt-3 flex justify-between font-bold text-lg text-gray-800">
                <span>Total</span><span>₹{total}</span>
              </div>
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-400">
              <p>💳 Cash on Delivery</p>
            </div>
            <button onClick={handlePlaceOrder} disabled={placing || !isLoggedIn}
              className="w-full mt-5 py-4 rounded-xl font-bold text-white text-base transition-all hover:scale-105 disabled:opacity-60 disabled:hover:scale-100"
              style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
              {placing ? "Placing Order..." : "Place Order →"}
            </button>
            {!isLoggedIn && (
              <p className="text-center text-xs text-gray-400 mt-3">
                <Link to="/login" className="text-orange-600 font-medium">Login</Link> to place order
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
