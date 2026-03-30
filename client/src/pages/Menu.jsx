import { useState, useContext, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { getRestaurant, getRestaurantMenu } from "../services/api";
import { itemImages } from "../data/imageMap";
import { restaurantImages } from "../data/restaurantImageMap";

export default function Menu() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart, getTotal, totalItems, clearCart } = useContext(CartContext);
  const { isLoggedIn } = useContext(AuthContext);

  const [restaurant, setRestaurant] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchData = async () => {
      try {
        const [rRes, mRes] = await Promise.all([getRestaurant(id), getRestaurantMenu(id)]);
        setRestaurant(rRes.data);
        setCategories(mRes.data.categories || []);
      } catch { setError("Restaurant not found"); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="text-5xl mb-4 animate-bounce">🍽️</div><p className="text-gray-500">Loading menu...</p></div>
    </div>
  );
  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

  const filteredCategories = categories.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) => !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.description?.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  const getQty = (itemId) => cart.find((c) => c.id === itemId)?.qty || 0;
  const imgSrc = restaurantImages[restaurant.imageKey];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Restaurant Hero */}
      <div className="relative h-56 overflow-hidden">
        {imgSrc ? <img src={imgSrc} alt={restaurant.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full bg-gradient-to-br from-orange-200 to-red-300 flex items-center justify-center text-8xl">🍽️</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>
          <p className="text-orange-200 text-sm mt-1">{restaurant.cuisine}</p>
          <div className="flex items-center gap-4 mt-2 text-sm">
            <span className="bg-green-600 px-2 py-0.5 rounded font-bold">⭐ {restaurant.rating}</span>
            <span>🕐 {restaurant.deliveryTime} mins</span>
            <span>₹{restaurant.minOrder} min order</span>
            {!restaurant.isOpen && <span className="bg-red-600 px-2 py-0.5 rounded">Closed</span>}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <input type="text" placeholder="🔍 Search in menu..." value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-orange-400 bg-white text-sm" />
      </div>

      <div className="max-w-5xl mx-auto px-4 pb-32 flex gap-6">
        {/* Category nav (desktop) */}
        <div className="hidden md:block w-48 flex-shrink-0">
          <div className="sticky top-20 bg-white rounded-2xl border border-gray-100 p-2 space-y-1">
            {categories.map((cat, i) => (
              <button key={cat.name} onClick={() => { setActiveCategory(i); document.getElementById(`cat-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeCategory === i ? "bg-orange-500 text-white" : "text-gray-600 hover:bg-orange-50"}`}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu items */}
        <div className="flex-1 space-y-8">
          {(searchQuery ? filteredCategories : categories).map((cat, i) => (
            <div key={cat.name} id={`cat-${i}`}>
              <h2 className="text-xl font-bold text-gray-800 mb-4 sticky top-16 bg-gray-50 py-2 z-10">{cat.name}</h2>
              <div className="space-y-3">
                {cat.items.map((item) => {
                  const qty = getQty(item._id || item.id);
                  return (
                    <div key={item._id || item.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 hover:shadow-md transition-shadow">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center flex-shrink-0 ${item.isVeg ? "border-green-600" : "border-red-600"}`}>
                            <span className={`w-2 h-2 rounded-full ${item.isVeg ? "bg-green-600" : "bg-red-600"}`} />
                          </span>
                          {item.isBestseller && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold">⭐ Bestseller</span>}
                        </div>
                        <h3 className="font-bold text-gray-800">{item.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                        <p className="font-bold text-gray-800 mt-2">₹{item.price}</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 flex-shrink-0 w-24">
                        {itemImages[item.imageKey] && (
                          <img src={itemImages[item.imageKey]} alt={item.name} className="w-24 h-20 object-cover rounded-xl" />
                        )}
                        {restaurant.isOpen && (
                          qty > 0 ? (
                            <div className="flex items-center gap-2 bg-orange-500 text-white rounded-xl px-2 py-1">
                              <button onClick={() => removeFromCart(item._id || item.id)} className="font-bold text-lg leading-none">−</button>
                              <span className="font-bold w-4 text-center">{qty}</span>
                              <button onClick={() => addToCart({ id: item._id || item.id, name: item.name, price: item.price, imageKey: item.imageKey, isVeg: item.isVeg }, restaurant._id || id, restaurant.name)} className="font-bold text-lg leading-none">+</button>
                            </div>
                          ) : (
                            <button onClick={() => addToCart({ id: item._id || item.id, name: item.name, price: item.price, imageKey: item.imageKey, isVeg: item.isVeg }, restaurant._id || id, restaurant.name)}
                              className="w-full py-1.5 rounded-xl border-2 border-orange-500 text-orange-600 font-bold text-sm hover:bg-orange-50 transition-all">
                              ADD
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center z-50 px-4">
          <button onClick={() => navigate("/cart")}
            className="flex items-center gap-4 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold text-base transition-all hover:scale-105"
            style={{ background: "linear-gradient(135deg, #ea580c, #dc2626)" }}>
            <span className="bg-white/20 rounded-lg px-2 py-0.5">{totalItems} items</span>
            <span>View Cart</span>
            <span>₹{getTotal()}</span>
          </button>
        </div>
      )}
    </div>
  );
}
