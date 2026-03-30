import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

// Attach token automatically to every request
API.interceptors.request.use((config) => {
  const token =
    sessionStorage.getItem("biteup_token") ||
    sessionStorage.getItem("biteup_owner_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Customer Auth ──────────────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const getMe = () => API.get("/auth/me");
export const updateProfile = (data) => API.put("/auth/me", data);
export const addAddress = (data) => API.post("/auth/address", data);
export const deleteAddress = (addressId) => API.delete(`/auth/address/${addressId}`);

// ─── Owner Auth ──────────────────────────────────────────────────────────────
export const registerOwner = (data) => API.post("/owner/register", data);
export const loginOwner = (data) => API.post("/owner/login", data);
export const getOwnerMe = () => API.get("/owner/me");
export const updateRestaurant = (data) => API.put("/owner/restaurant", data);

// ─── Restaurants ─────────────────────────────────────────────────────────────
// lat/lng preferred; falls back to city string
export const getRestaurants = (params) => API.get("/restaurants", { params });
export const getRestaurant = (id) => API.get(`/restaurants/${id}`);
export const getRestaurantMenu = (id) => API.get(`/restaurants/${id}/menu`);

// ─── Orders (Customer) ───────────────────────────────────────────────────────
export const placeOrder = (data) => API.post("/orders", data);
export const getMyOrders = () => API.get("/orders/mine");
export const getOrder = (id) => API.get(`/orders/${id}`);

// ─── Owner Menu CRUD ─────────────────────────────────────────────────────────
export const getOwnerMenu = () => API.get("/owner/menu");
export const addMenuItem = (data) => API.post("/owner/menu", data);
export const updateMenuItem = (itemId, data) => API.put(`/owner/menu/${itemId}`, data);
export const deleteMenuItem = (itemId) => API.delete(`/owner/menu/${itemId}`);
export const toggleMenuItemAvailability = (itemId) =>
  API.patch(`/owner/menu/${itemId}/toggle`);

// ─── Owner Orders ─────────────────────────────────────────────────────────────
export const getRestaurantOrders = (params) =>
  API.get("/orders/restaurant/all", { params });
export const getRestaurantStats = () => API.get("/orders/restaurant/stats");
export const updateOrderStatus = (orderId, status, note) =>
  API.patch(`/orders/restaurant/${orderId}/status`, { status, note });

export default API;
