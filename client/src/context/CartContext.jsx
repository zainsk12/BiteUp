import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [cartRestaurantId, setCartRestaurantId] = useState(null);
  const [cartRestaurantName, setCartRestaurantName] = useState("");

  const addToCart = (item, restaurantId, restaurantName) => {
    if (cartRestaurantId && cartRestaurantId !== restaurantId) {
      if (!window.confirm(`Your cart has items from ${cartRestaurantName}. Clear cart and add from ${restaurantName}?`)) return;
      setCart([]);
    }
    setCartRestaurantId(restaurantId);
    setCartRestaurantName(restaurantName);
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) return prev.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === itemId);
      if (existing?.qty > 1) return prev.map((c) => c.id === itemId ? { ...c, qty: c.qty - 1 } : c);
      const updated = prev.filter((c) => c.id !== itemId);
      if (updated.length === 0) { setCartRestaurantId(null); setCartRestaurantName(""); }
      return updated;
    });
  };

  const clearCart = () => { setCart([]); setCartRestaurantId(null); setCartRestaurantName(""); };
  const getTotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, getTotal, totalItems, cartRestaurantId, cartRestaurantName }}>
      {children}
    </CartContext.Provider>
  );
}
