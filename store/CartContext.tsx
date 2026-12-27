import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from '../api/products';

export type CartItem = Product & { quantity: number };
type CartContextValue = {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (rowKey: string) => void;
  changeQuantity: (rowKey: string, quantity: number) => void;
  total: number;
  storageWarning: string | null;
};

const CART_KEY = '@lemici/cart';
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY)
      .then((stored) => {
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setCart(parsed.filter((item) => item && item.rowKey));
        }
      })
      .catch(() => setStorageWarning('Saved cart could not be loaded.'))
      .finally(() => { loaded.current = true; });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(cart)).catch(() =>
      setStorageWarning('Could not save the cart. It will be kept until this app closes.')
    );
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.rowKey === product.rowKey);
      if (existing) return current.map((item) =>
        item.rowKey === product.rowKey ? { ...item, quantity: item.quantity + 1 } : item
      );
      return [...current, { ...product, quantity: 1 }];
    });
  };
  const removeFromCart = (rowKey: string) =>
    setCart((current) => current.filter((item) => item.rowKey !== rowKey));
  const changeQuantity = (rowKey: string, quantity: number) =>
    setCart((current) => quantity <= 0
      ? current.filter((item) => item.rowKey !== rowKey)
      : current.map((item) => item.rowKey === rowKey ? { ...item, quantity } : item)
    );
  const total = useMemo(() => cart.reduce((sum, item) =>
    sum + (Number.isFinite(item.price) && item.price != null ? item.price * item.quantity : 0), 0
  ), [cart]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, changeQuantity, total, storageWarning }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
