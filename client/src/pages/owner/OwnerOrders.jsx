import { useState, useEffect } from "react";
import { getRestaurantOrders, updateOrderStatus } from "../../services/api";
import { toast } from "react-toastify";

const STATUSES = ["All", "Pending", "Accepted", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];
const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-800", Accepted: "bg-blue-100 text-blue-800",
  Preparing: "bg-purple-100 text-purple-800", "Out for Delivery": "bg-orange-100 text-orange-800",
  Delivered: "bg-green-100 text-green-800", Cancelled: "bg-red-100 text-red-800",
};
const STATUS_FLOW = { Pending: "Accepted", Accepted: "Preparing", Preparing: "Out for Delivery", "Out for Delivery": "Delivered" };

export default function OwnerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (filter !== "All") params.status = filter;
      const { data } = await getRestaurantOrders(params);
      setOrders(data.orders);
      setTotal(data.total);
    } catch { toast.error("Failed to load orders"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [filter, page]);

  const handleStatus = async (orderId, status, note = "") => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, status, note);
      toast.success(`Order → ${status}`);
      fetchOrders();
    } catch { toast.error("Failed"); }
    finally { setUpdating(null); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">All Orders</h1>
            <p className="text-gray-400 text-sm mt-1">{total} total orders</p>
          </div>
        </div>

        {/* Status filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => { setFilter(s); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${filter === s ? "bg-orange-500 text-white shadow-md" : "bg-white text-gray-600 border border-gray-200 hover:border-orange-300"}`}>
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-20 animate-pulse" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-gray-500">No {filter !== "All" ? filter.toLowerCase() : ""} orders</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 cursor-pointer" onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{order.user?.name || "Customer"}</p>
                        <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800">₹{order.total}</p>
                      <p className="text-xs text-gray-400">{order.items.length} item{order.items.length > 1 ? "s" : ""}</p>
                    </div>
                  </div>
                </div>

                {expanded === order._id && (
                  <div className="border-t border-gray-100 p-4 bg-gray-50/50 space-y-4">
                    <div className="space-y-1">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-gray-700">{item.name} ×{item.qty}</span>
                          <span className="text-gray-500">₹{item.price * item.qty}</span>
                        </div>
                      ))}
                      <div className="border-t pt-2 flex justify-between font-bold text-sm"><span>Total</span><span>₹{order.total}</span></div>
                    </div>
                    <div className="text-sm text-gray-500">
                      <p>📍 {order.deliveryAddress.line1}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}</p>
                      {order.user?.phone && <p>📞 {order.user.phone}</p>}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {STATUS_FLOW[order.status] && (
                        <button onClick={() => handleStatus(order._id, STATUS_FLOW[order.status])}
                          disabled={updating === order._id}
                          className="px-4 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                          style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                          {updating === order._id ? "..." : `→ ${STATUS_FLOW[order.status]}`}
                        </button>
                      )}
                      {["Pending", "Accepted", "Preparing"].includes(order.status) && (
                        <button onClick={() => handleStatus(order._id, "Cancelled", "Cancelled by restaurant")}
                          disabled={updating === order._id}
                          className="px-4 py-2 rounded-xl text-sm font-bold text-red-600 border border-red-200 hover:bg-red-50">
                          Cancel
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-300">Order: {order._id}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {total > 15 && (
          <div className="flex justify-center gap-2 mt-6">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 disabled:opacity-40 hover:bg-gray-100">← Prev</button>
            <span className="px-4 py-2 text-sm text-gray-500">Page {page} of {Math.ceil(total / 15)}</span>
            <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / 15)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 disabled:opacity-40 hover:bg-gray-100">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
