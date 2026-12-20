// Shopping cart - stored locally per user with AsyncStorage
import React, { createContext, useContext, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { KEYS, usePersistedState } from '../utils/storage';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = usePersistedState(user ? KEYS.cart(user.id) : null, []);

  // returns { ok, message } so screens can show feedback
  const addToCart = (product, qty = 1) => {
    const existing = items.find((i) => i.product_id === product.id);
    const newQty = (existing?.quantity || 0) + qty;
    if (newQty > product.stock) {
      return { ok: false, message: `Only ${product.stock} in stock` };
    }
    if (existing) {
      setItems(items.map((i) => (i.product_id === product.id ? { ...i, quantity: newQty, stock: product.stock } : i)));
    } else {
      setItems([
        ...items,
        { product_id: product.id, name: product.name, price: product.price, image: product.image, stock: product.stock, quantity: qty },
      ]);
    }
    return { ok: true };
  };

  const setQuantity = (productId, qty) => {
    if (qty < 1) return removeFromCart(productId);
    setItems(items.map((i) => (i.product_id === productId ? { ...i, quantity: Math.min(qty, i.stock) } : i)));
  };

  const removeFromCart = (productId) => setItems(items.filter((i) => i.product_id !== productId));
  const clearCart = () => setItems([]);

  const { count, total } = useMemo(
    () => ({
      count: items.reduce((s, i) => s + i.quantity, 0),
      total: items.reduce((s, i) => s + i.quantity * i.price, 0),
    }),
    [items]
  );

  return (
    <CartContext.Provider value={{ items, count, total, addToCart, setQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}
