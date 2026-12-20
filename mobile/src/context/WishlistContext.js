// Favourites - stored locally per user with AsyncStorage
import React, { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import { KEYS, usePersistedState } from '../utils/storage';

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = usePersistedState(user ? KEYS.wishlist(user.id) : null, []);

  const isFavourite = (id) => items.some((p) => p.id === id);
  const toggle = (product) =>
    setItems(isFavourite(product.id) ? items.filter((p) => p.id !== product.id) : [...items, product]);

  return (
    <WishlistContext.Provider value={{ items, isFavourite, toggle }}>{children}</WishlistContext.Provider>
  );
}
