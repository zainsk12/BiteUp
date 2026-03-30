import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { getRestaurantStats, getRestaurantOrders, updateOrderStatus } from "../../services/api";
import { toast } from "react-toastify";

const STATUS_FLOW = { Pending: "Accepted", Accepted: "Preparing", Preparing: "Out for Delivery", "Out for Delivery": "Delivered" };
const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Accepted: "bg-blue-100 text-blue-800 border-blue-200",
  Preparing: "bg-purple-100 text-purple-800 border-purple-200",
  "Out for Delivery": "bg-orange-100 text-orange-800 border-orange-200",
  Delivered: "bg-green-100 text-green-800 border-green-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
};
const STATUS_ICONS = { Pending: "⏳", Accepted: "✅", Preparing: "👨‍🍳", "Out for Delivery": "🛵", Delivered: "🎉", Cancelled: "❌" };

export default function OwnerDashboard() {
  const { owner } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [liveOrders, setLiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const fetchData = async () => {
    try {
      const [sRes, oRes] = await Promise.all([
        getRestaurantStats(),
        getRestaurantOrders({ status: "Pending" }),
      ]);
      setStats(sRes.data);
      // Merge pending + active
      const active = await getRestaurantOrders({ status: "Accepted" });
      const prep = await getRestaurantOrders({ status: "Preparing" });
      const out = await getRestaurantOrders({ status: "Out for Delivery" });
      setLiveOrders([
        ...oRes.data.orders,
        ...active.data.orders,
        ...prep.data.orders,
        ...out.data.orders,
      ]);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); const id = setInterval(fetchData, 30000); return () => clearInterval(id); }, []);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, nextStatus);
      toast.success(`Order ${nextStatus}`);
      fetchData();
    } catch { toast.error("Failed to update status"); }
    finally { setUpdating(null); }
  };

  const handleCancel = async (orderId) => {
    if (!confirm("Cancel this order?")) return;
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, "Cancelled", "Cancelled by restaurant");
      toast.success("Order cancelled");
      fetchData();
    } catch { toast.error("Failed to cancel"); }
    finally { setUpdating(null); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">{owner?.restaurant?.name || "Your Restaurant"} · {new Date().toLocaleDateString("en-IN", { dateStyle: "full" })}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/owner/orders" className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-100">All Orders</Link>
            <Link to="/owner/menu" className="px-4 py-2 rounded-xl text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>Manage Menu</Link>
          </div>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {[...Array(5)].map((_, i) => <div key={i} className="bg-white rounded-2xl p-5 h-24 animate-pulse" />)}
          </div>
        ) : stats && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {[
              { label: "Total Orders", value: stats.total, icon: "📦", color: "from-blue-500 to-blue-600" },
              { label: "Pending", value: stats.pending, icon: "⏳", color: "from-yellow-500 to-orange-500" },
              { label: "Active", value: stats.active, icon: "🔥", color: "from-purple-500 to-pink-500" },
              { label: "Delivered", value: stats.delivered, icon: "✅", color: "from-green-500 to-emerald-600" },
              { label: "Today's Revenue", value: `₹${stats.todayRevenue}`, icon: "💰", color: "from-orange-500 to-red-600" },
            ].map(({ label, value, icon, color }) => (
              <div key={label} className={`bg-gradient-to-br ${color} rounded-2xl p-5 text-white`}>
                <p className="text-2xl mb-1">{icon}</p>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-white/80 text-xs font-medium mt-1">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Live Orders */}
        <h2 className="text-lg font-bold text-gray-800 mb-4">🔴 Live Orders <span className="text-sm font-normal text-gray-400">(auto-refreshes every 30s)</span></h2>
        {liveOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="text-5xl mb-3">😴</div>
            <p className="text-gray-500 font-medium">No active orders right now</p>
            <p className="text-gray-400 text-sm mt-1">New orders will appear here automatically</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {liveOrders.map((order) => {
              const nextStatus = STATUS_FLOW[order.status];
              return (
                <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className={`px-5 py-3 border-b flex items-center justify-between ${STATUS_COLORS[order.status]}`}>
                    <span className="font-bold text-sm">{STATUS_ICONS[order.status]} {order.status}</span>
                    <span className="text-xs opacity-70">{new Date(order.createdAt).toLocaleTimeString("en-IN", { timeStyle: "short" })}</span>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-bold text-gray-800">{order.user?.name || "Customer"}</p>
                        <p className="text-xs text-gray-400">{order.user?.phone || order.user?.email}</p>
                      </div>
                      <p className="font-bold text-orange-600 text-lg">₹{order.total}</p>
                    </div>
                    <div className="space-y-1 mb-3">
                      {order.items.map((item, i) => (
                        <p key={i} className="text-sm text-gray-600">{item.name} <span className="text-gray-400">×{item.qty}</span></p>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mb-4">📍 {order.deliveryAddress.line1}, {order.deliveryAddress.city}</p>
                    <div className="flex gap-2">
                      {nextStatus && (
                        <button onClick={() => handleStatusUpdate(order._id, nextStatus)}
                          disabled={updating === order._id}
                          className="flex-1 py-2.5 rounded-xl font-bold text-white text-sm disabled:opacity-60"
                          style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                          {updating === order._id ? "..." : `→ ${nextStatus}`}
                        </button>
                      )}
                      {order.status === "Pending" && (
                        <button onClick={() => handleCancel(order._id)} disabled={updating === order._id}
                          className="px-4 py-2.5 rounded-xl font-bold text-red-600 border border-red-200 hover:bg-red-50 text-sm disabled:opacity-60">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
