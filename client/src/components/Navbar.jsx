import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import { LocationContext } from "../context/LocationContext";
import logo from "../assets/logo.png";

export default function Navbar() {
  const { user, isLoggedIn, logout, isOwnerLoggedIn, ownerLogout } = useContext(AuthContext);
  const { totalItems } = useContext(CartContext);
  const { city, availableCities, selectCity, detectLocation, detecting } = useContext(LocationContext);
  const navigate = useNavigate();
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => { logout(); navigate("/"); setShowUserMenu(false); };
  const handleOwnerLogout = () => { ownerLogout(); navigate("/"); };

  if (isOwnerLoggedIn) {
    return (
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/owner/dashboard" className="flex items-center gap-2">
            <img src={logo} alt="BiteUp" className="h-8 w-8 object-contain" />
            <span className="font-bold text-orange-600 text-lg">BiteUp <span className="text-gray-400 text-sm font-normal">| Owner Portal</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/owner/dashboard" className="text-sm font-medium text-gray-600 hover:text-orange-600 px-3 py-2 rounded-xl hover:bg-orange-50">Dashboard</Link>
            <Link to="/owner/orders" className="text-sm font-medium text-gray-600 hover:text-orange-600 px-3 py-2 rounded-xl hover:bg-orange-50">Orders</Link>
            <Link to="/owner/menu" className="text-sm font-medium text-gray-600 hover:text-orange-600 px-3 py-2 rounded-xl hover:bg-orange-50">Menu</Link>
            <Link to="/owner/settings" className="text-sm font-medium text-gray-600 hover:text-orange-600 px-3 py-2 rounded-xl hover:bg-orange-50">Settings</Link>
            <button onClick={handleOwnerLogout} className="text-sm px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">Logout</button>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 mr-2">
          <img src={logo} alt="BiteUp" className="h-9 w-9 object-contain" />
          <span className="font-bold text-orange-600 text-xl hidden sm:block">BiteUp</span>
        </Link>

        <div className="relative">
          <button onClick={() => setShowCityPicker(!showCityPicker)}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-orange-600 border border-gray-200 rounded-xl px-3 py-2 hover:border-orange-300 transition-all">
            <span>📍</span>
            <span className="max-w-[100px] truncate">{city || "Set Location"}</span>
            <span className="text-gray-400 text-xs">▾</span>
          </button>
          {showCityPicker && (
            <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 p-2">
              <button onClick={() => { detectLocation(); setShowCityPicker(false); }} disabled={detecting}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-orange-600 hover:bg-orange-50 flex items-center gap-2">
                {detecting ? "⏳ Detecting..." : "🎯 Detect my location"}
              </button>
              <div className="border-t border-gray-100 my-1" />
              {availableCities.map((c) => (
                <button key={c} onClick={() => { selectCity(c); setShowCityPicker(false); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-orange-50 ${city === c ? "text-orange-600 font-semibold bg-orange-50" : "text-gray-700"}`}>
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              <Link to="/cart" className="relative flex items-center gap-1 px-3 py-2 rounded-xl hover:bg-orange-50 transition-all">
                <span className="text-xl">🛒</span>
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">{totalItems}</span>
                )}
                <span className="text-sm font-medium text-gray-700 hidden sm:block">Cart</span>
              </Link>
              <Link to="/orders" className="text-sm font-medium text-gray-600 hover:text-orange-600 px-3 py-2 rounded-xl hover:bg-orange-50 hidden sm:block">Orders</Link>
              <div className="relative">
                <button onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-orange-50">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm">
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm font-medium text-gray-700 hidden sm:block max-w-[80px] truncate">{user?.name}</span>
                  <span className="text-gray-400 text-xs">▾</span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 p-2">
                    <Link to="/profile" onClick={() => setShowUserMenu(false)} className="block px-3 py-2.5 text-sm text-gray-700 hover:bg-orange-50 rounded-xl">👤 Profile</Link>
                    <Link to="/orders" onClick={() => setShowUserMenu(false)} className="block px-3 py-2.5 text-sm text-gray-700 hover:bg-orange-50 rounded-xl">📦 My Orders</Link>
                    <div className="border-t border-gray-100 my-1" />
                    <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl">🚪 Logout</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-orange-600 px-3 py-2 rounded-xl hover:bg-orange-50">Login</Link>
              <Link to="/signup" className="text-sm font-bold text-white px-4 py-2 rounded-xl transition-all hover:scale-105"
                style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>Sign up</Link>
              <Link to="/owner/login" className="text-xs text-gray-400 hover:text-orange-500 px-2 py-1 rounded-lg border border-gray-200 hover:border-orange-300 hidden sm:block">
                🏪 Owner
              </Link>
            </>
          )}
        </div>
      </div>
      {(showCityPicker || showUserMenu) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowCityPicker(false); setShowUserMenu(false); }} />
      )}
    </nav>
  );
}
