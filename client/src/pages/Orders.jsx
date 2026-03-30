import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { getMyOrders } from "../services/api";

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-700",
  Accepted: "bg-blue-100 text-blue-700",
  Preparing: "bg-purple-100 text-purple-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

const STATUS_ICONS = {
  Pending: "⏳", Accepted: "✅", Preparing: "👨‍🍳",
  "Out for Delivery": "🛵", Delivered: "🎉", Cancelled: "❌",
};

export default function Orders() {
  const { isLoggedIn } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) { setLoading(false); return; }
    getMyOrders()
      .then(({ data }) => setOrders(data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [isLoggedIn]);

  if (!isLoggedIn) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-6xl mb-4">📦</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Track your orders</h2>
        <p className="text-gray-400 mb-6">Login to view your order history</p>
        <Link to="/login" className="px-6 py-3 rounded-xl font-bold text-white" style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>Login</Link>
      </div>
    </div>
  );

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
          <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
          <div className="h-3 bg-gray-200 rounded w-full" />
        </div>
      ))}
    </div>
  );

  if (orders.length === 0) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-7xl mb-4">🍽️</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">No orders yet</h2>
        <p className="text-gray-400 mb-6">Your order history will appear here</p>
        <Link to="/" className="px-6 py-3 rounded-xl font-bold text-white" style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>Order Now</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">📦 My Orders</h1>
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="p-5 cursor-pointer" onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="font-bold text-gray-800 text-base">{order.restaurantName}</p>
                    <p className="text-sm text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                    <p className="text-sm text-gray-600 mt-2">
                      {order.items.slice(0, 2).map((i) => `${i.name} ×${i.qty}`).join(", ")}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-gray-800 text-lg">₹{order.total}</p>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full mt-2 inline-block ${STATUS_COLORS[order.status]}`}>
                      {STATUS_ICONS[order.status]} {order.status}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-orange-500 mt-2 font-medium">{expanded === order._id ? "▲ Hide details" : "▼ View details"}</p>
              </div>

              {expanded === order._id && (
                <div className="border-t border-gray-100 p-5 space-y-5 bg-gray-50/50">
                  {/* Items */}
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Items Ordered</p>
                    <div className="space-y-2">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-gray-700">{item.name} <span className="text-gray-400">×{item.qty}</span></span>
                          <span className="font-medium text-gray-800">₹{item.price * item.qty}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-200 mt-3 pt-3 space-y-1 text-sm">
                      <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
                      <div className="flex justify-between text-gray-500"><span>Delivery</span><span>₹{order.deliveryFee}</span></div>
                      <div className="flex justify-between text-gray-500"><span>Taxes</span><span>₹{order.taxes}</span></div>
                      <div className="flex justify-between font-bold text-gray-800 text-base pt-1"><span>Total</span><span>₹{order.total}</span></div>
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Delivery Address</p>
                    <p className="text-sm text-gray-700">{order.deliveryAddress.label}: {order.deliveryAddress.line1}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}</p>
                  </div>

                  {/* Status Timeline */}
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Order Timeline</p>
                    <div className="space-y-2">
                      {order.statusHistory.map((s, i) => (
                        <div key={i} className="flex items-start gap-3 text-sm">
                          <span className="text-lg flex-shrink-0">{STATUS_ICONS[s.status] || "📋"}</span>
                          <div>
                            <p className="font-medium text-gray-800">{s.status}</p>
                            {s.note && <p className="text-gray-400 text-xs">{s.note}</p>}
                            <p className="text-gray-400 text-xs">{new Date(s.changedAt).toLocaleTimeString("en-IN", { timeStyle: "short" })}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-gray-400">Order ID: {order._id}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
