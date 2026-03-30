import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { LocationContext } from "../context/LocationContext";
import RestaurantCard from "../components/RestaurantCard";
import { getRestaurants } from "../services/api";

const CATEGORIES = [
  { name: "Biryani", icon: "🍛" }, { name: "Mughlai", icon: "🍗" },
  { name: "North Indian", icon: "🥘" }, { name: "Chinese", icon: "🥡" },
  { name: "South Indian", icon: "🥞" }, { name: "Kebabs", icon: "🍖" },
  { name: "Desserts", icon: "🍰" }, { name: "Drinks", icon: "🥤" },
];

export default function Home() {
  const { coords, city, detectLocation, detecting, availableCities, selectCity, error: locError } = useContext(LocationContext);
  const [search, setSearch] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [browsedAll, setBrowsedAll] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!coords && !city && !browsedAll) { setRestaurants([]); return; }
      fetchRestaurants();
    }, 300);
    return () => clearTimeout(timer);
  }, [coords, city, search, browsedAll]);

  const fetchRestaurants = async () => {
    setLoading(true); setFetchError("");
    try {
      const params = {};
      if (coords?.lat && coords?.lng) { params.lat = coords.lat; params.lng = coords.lng; params.radius = 60; }
      else if (city) params.city = city;
      if (search) params.search = search;
      const { data } = await getRestaurants(params);
      setRestaurants(data.restaurants || []);
    } catch { setFetchError("Failed to load restaurants. Is the server running?"); setRestaurants([]); }
    finally { setLoading(false); }
  };

  const needsLocation = !coords && !city && !browsedAll;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #1a0a00 0%, #7c2d12 50%, #ea580c 100%)" }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 25% 50%, white 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>
        <div className="relative w-full px-6 py-20 text-center">
          <p className="text-orange-300 text-sm font-semibold tracking-[0.3em] uppercase mb-4">🚀 Fast Delivery · Fresh Food · Always</p>
          <h1 className="text-white mb-6 leading-tight" style={{ fontSize: "clamp(2.2rem, 5vw, 3.8rem)", fontFamily: "'Georgia', serif", fontWeight: 700 }}>
            Hungry? We've got you <br /><span style={{ color: "#fb923c" }}>covered.</span>
          </h1>
          <p className="text-orange-100 text-lg mb-10 max-w-xl mx-auto">Order from the best local restaurants with easy, on-demand delivery right to your door.</p>
          <div className="relative max-w-2xl mx-auto">
            <div className="flex items-center bg-white rounded-2xl shadow-2xl overflow-hidden">
              <span className="pl-5 text-gray-400 text-xl">🔍</span>
              <input type="text" placeholder="Search restaurants, cuisines, or dishes..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 px-4 py-5 text-gray-800 placeholder-gray-400 outline-none text-base" />
              <button onClick={fetchRestaurants} className="m-2 px-8 py-3 rounded-xl font-bold text-white text-base transition-transform hover:scale-105"
                style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>Search</button>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-8 text-orange-200 text-sm">
            <span>✓ 500+ Restaurants</span><span>✓ 30 min delivery</span><span>✓ No hidden charges</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">What's on your mind?</h2>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map((cat) => (
            <button key={cat.name} onClick={() => setSearch(cat.name)}
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition-all hover:-translate-y-1 hover:border-orange-300">
              <span className="text-3xl">{cat.icon}</span>
              <span className="text-xs font-semibold text-gray-600">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-16">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <h2 className="text-2xl font-bold text-gray-800">
              {search ? "Search Results" : city ? `🔥 Top Restaurants in ${city}` : "🔥 All Restaurants"}
            </h2>
            {search && (
              <div className="flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
                {search}<button onClick={() => setSearch("")} className="font-bold hover:text-red-600">✕</button>
              </div>
            )}
          </div>
          {!loading && <span className="text-sm text-gray-500">{restaurants.length} restaurants</span>}
        </div>

        {needsLocation && (
          <div className="bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200 rounded-2xl p-8 text-center mb-8">
            <div className="text-5xl mb-4">📍</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Set your delivery location</h3>
            <p className="text-gray-500 mb-6">We'll show you restaurants near you</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center flex-wrap">
              <button onClick={detectLocation} disabled={detecting}
                className="px-6 py-3 rounded-xl font-bold text-white transition-all hover:scale-105 disabled:opacity-60"
                style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
                {detecting ? "Detecting..." : "🎯 Use my location"}
              </button>
              {availableCities.map((c) => (
                <button key={c} onClick={() => selectCity(c)}
                  className="px-4 py-2 rounded-xl border border-orange-300 text-orange-700 bg-white hover:bg-orange-50 text-sm font-medium">{c}</button>
              ))}
            </div>
            <button onClick={() => setBrowsedAll(true)} className="mt-4 text-sm text-gray-400 hover:text-orange-500 underline">
              Browse all restaurants instead
            </button>
            {locError && <p className="text-red-500 text-sm mt-3">{locError}</p>}
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="h-44 bg-gray-200" /><div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" /><div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {fetchError && !loading && (
          <div className="text-center py-16 text-red-500">
            <div className="text-5xl mb-3">⚠️</div>
            <p className="font-semibold">{fetchError}</p>
            <button onClick={fetchRestaurants} className="mt-4 px-4 py-2 bg-orange-100 text-orange-700 rounded-xl text-sm font-medium hover:bg-orange-200">Retry</button>
          </div>
        )}

        {!loading && !fetchError && !needsLocation && restaurants.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <div className="text-6xl mb-4">😕</div>
            <p className="text-xl font-semibold">No restaurants found</p>
            <p className="text-sm mt-2">Try a different city or search term</p>
          </div>
        )}

        {!loading && !fetchError && restaurants.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
