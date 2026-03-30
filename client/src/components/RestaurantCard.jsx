import { useNavigate } from "react-router-dom";
import { restaurantImages } from "../data/restaurantImageMap";

const RestaurantCard = ({ restaurant }) => {
  const navigate = useNavigate();
  const imgSrc = restaurantImages[restaurant.imageKey] || restaurantImages["default-restaurant"];

  return (
    <div onClick={() => navigate(`/menu/${restaurant._id}`)}
      className="bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 group">
      <div className="relative overflow-hidden">
        {imgSrc ? (
          <img src={imgSrc} alt={restaurant.name} className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-44 bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center text-5xl">🍽️</div>
        )}
        {!restaurant.isOpen && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold text-lg bg-black/60 px-4 py-2 rounded-xl">Currently Closed</span>
          </div>
        )}
        {restaurant.discount && restaurant.isOpen && (
          <div className="absolute bottom-0 left-0 right-0 text-white text-xs font-bold py-2 px-3"
            style={{ background: "linear-gradient(135deg, #1a0a00cc, #ea580ccc)" }}>
            🏷️ {restaurant.discount}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-bold text-gray-800 text-base">{restaurant.name}</h3>
          <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg text-white ml-2"
            style={{ background: restaurant.rating >= 4.5 ? "#16a34a" : "#ea580c" }}>
            ⭐ {restaurant.rating}
          </span>
        </div>
        <p className="text-gray-500 text-sm mb-1">{restaurant.cuisine}</p>
        <p className="text-gray-400 text-xs mb-3">📍 {restaurant.city}{restaurant.address ? `, ${restaurant.address}` : ""}</p>
        <div className="flex items-center justify-between text-sm text-gray-500 border-t border-gray-100 pt-3">
          <span>🕐 {restaurant.deliveryTime} mins</span>
          <span>₹{restaurant.minOrder} min order</span>
        </div>
        {restaurant.tags?.length > 0 && (
          <div className="flex gap-1 mt-2 flex-wrap">
            {restaurant.tags.map((tag) => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: "#fff7ed", color: "#ea580c" }}>{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantCard;
