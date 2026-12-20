// AsyncStorage helpers - local persistence layer
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  TOKEN: '@velora_token',
  USER: '@velora_user',
  cart: (userId) => `@velora_cart_${userId}`,
  wishlist: (userId) => `@velora_wishlist_${userId}`,
  RECENT_SEARCHES: '@velora_recent_searches',
};

// useState that is automatically saved to / loaded from AsyncStorage
export function usePersistedState(key, initial) {
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    setReady(false);
    if (!key) {
      setState(initial);
      return undefined;
    }
    AsyncStorage.getItem(key)
      .then((v) => {
        if (!alive) return;
        setState(v ? JSON.parse(v) : initial);
        setReady(true);
      })
      .catch(() => alive && setReady(true));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (ready && key) AsyncStorage.setItem(key, JSON.stringify(state)).catch(() => {});
  }, [state, ready, key]);

  return [state, setState, ready];
}
