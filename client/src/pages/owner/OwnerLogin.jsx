import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { loginOwner, registerOwner } from "../../services/api";
import { toast } from "react-toastify";
import logo from "../../assets/logo.png";

export default function OwnerLogin() {
  const { ownerLogin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({ name: "", email: "", password: "", phone: "", restaurantName: "", cuisine: "", city: "", address: "", lat: "", lng: "" });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) return toast.error("Fill all fields");
    setLoading(true);
    try {
      const { data } = await loginOwner(loginForm);
      ownerLogin(data.token, data.owner);
      toast.success(`Welcome, ${data.owner.name}! 🏪`);
      navigate("/owner/dashboard");
    } catch (err) { toast.error(err.response?.data?.message || "Login failed"); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const { name, email, password, restaurantName, cuisine, city, lat, lng } = regForm;
    if (!name || !email || !password || !restaurantName || !cuisine || !city || !lat || !lng)
      return toast.error("Fill all required fields");
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password))
      return toast.error("Password: 8+ chars, A-Z, a-z, 0-9, special char");
    setLoading(true);
    try {
      const { data } = await registerOwner(regForm);
      ownerLogin(data.token, data.owner);
      toast.success("Restaurant registered! 🎉");
      navigate("/owner/dashboard");
    } catch (err) { toast.error(err.response?.data?.message || "Registration failed"); }
    finally { setLoading(false); }
  };

  const detectRestaurantLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRegForm((p) => ({ ...p, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        toast.success("Location detected");
      },
      () => toast.error("Could not detect location")
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <img src={logo} alt="BiteUp" className="h-16 w-16 mx-auto mb-3 object-contain" />
          <h1 className="text-3xl font-bold text-white">Owner Portal</h1>
          <p className="text-gray-400 mt-1">Manage your restaurant on BiteUp</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            {["login", "register"].map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-4 text-sm font-bold capitalize transition-all ${tab === t ? "text-orange-600 border-b-2 border-orange-500 bg-orange-50" : "text-gray-400 hover:text-gray-600"}`}>
                {t === "login" ? "🔐 Login" : "🏪 Register Restaurant"}
              </button>
            ))}
          </div>

          <div className="p-8">
            {tab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Owner Email</label>
                  <input type="email" value={loginForm.email} onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="owner@restaurant.com"
                    className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <input type="password" value={loginForm.password} onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Your password"
                    className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-all" />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-4 rounded-xl font-bold text-white text-base transition-all hover:scale-[1.02] disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                  {loading ? "Logging in..." : "Login to Dashboard →"}
                </button>
                <p className="text-xs text-gray-400 text-center mt-2">
                  Demo: mughal-darbar@biteup.demo / Owner@1234
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <p className="text-xs text-gray-400 bg-gray-50 rounded-xl p-3">Fields marked * are required. Your restaurant will appear to customers based on GPS coordinates.</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Your Name *</label>
                    <input value={regForm.name} onChange={(e) => setRegForm((p) => ({ ...p, name: e.target.value }))} placeholder="Full name"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Email *</label>
                    <input type="email" value={regForm.email} onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))} placeholder="owner@email.com"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Password *</label>
                    <input type="password" value={regForm.password} onChange={(e) => setRegForm((p) => ({ ...p, password: e.target.value }))} placeholder="Strong password"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Restaurant Name *</label>
                    <input value={regForm.restaurantName} onChange={(e) => setRegForm((p) => ({ ...p, restaurantName: e.target.value }))} placeholder="e.g. Spice Garden"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Cuisine *</label>
                    <input value={regForm.cuisine} onChange={(e) => setRegForm((p) => ({ ...p, cuisine: e.target.value }))} placeholder="e.g. North Indian · Chinese"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">City *</label>
                    <input value={regForm.city} onChange={(e) => setRegForm((p) => ({ ...p, city: e.target.value }))} placeholder="Nashik / Pune / Mumbai"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Street Address</label>
                    <input value={regForm.address} onChange={(e) => setRegForm((p) => ({ ...p, address: e.target.value }))} placeholder="Full street address"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">GPS Coordinates * (for location-based discovery)</label>
                    <div className="flex gap-2">
                      <input value={regForm.lat} onChange={(e) => setRegForm((p) => ({ ...p, lat: e.target.value }))} placeholder="Latitude"
                        className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                      <input value={regForm.lng} onChange={(e) => setRegForm((p) => ({ ...p, lng: e.target.value }))} placeholder="Longitude"
                        className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400" />
                      <button type="button" onClick={detectRestaurantLocation}
                        className="px-3 py-2.5 bg-orange-100 text-orange-600 rounded-xl text-sm font-medium hover:bg-orange-200">📍</button>
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-4 rounded-xl font-bold text-white text-base transition-all hover:scale-[1.02] disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                  {loading ? "Registering..." : "Register Restaurant →"}
                </button>
              </form>
            )}
          </div>
        </div>
        <p className="text-center mt-6 text-gray-400 text-sm">
          <Link to="/" className="hover:text-white">← Back to BiteUp</Link>
        </p>
      </div>
    </div>
  );
}
