import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from '../api/products';

export type CartItem = Product & { quantity: number };
export type CartNotice = { id: number; message: string };
type CartContextValue = {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (rowKey: string) => void;
  changeQuantity: (rowKey: string, quantity: number) => void;
  total: number;
  storageWarning: string | null;
  cartHydrated: boolean;
  cartNotice: CartNotice | null;
  dismissCartNotice: () => void;
};

const CART_KEY = '@lemici/cart';
const CartContext = createContext<CartContextValue | null>(null);

export function addCartItem(cart: CartItem[], product: Product): CartItem[] {
  const existing = cart.find((item) => item.rowKey === product.rowKey);
  if (existing) return cart.map((item) =>
    item.rowKey === product.rowKey
      ? { ...item, quantity: Math.min(Number.MAX_SAFE_INTEGER, item.quantity + 1) }
      : item
  );
  return [...cart, { ...product, quantity: 1 }];
}

export function removeCartItem(cart: CartItem[], rowKey: string): CartItem[] {
  return cart.filter((item) => item.rowKey !== rowKey);
}

export function changeCartQuantity(cart: CartItem[], rowKey: string, quantity: number): CartItem[] {
  if (!Number.isFinite(quantity)) return cart;
  const normalizedQuantity = Math.floor(quantity);
  if (normalizedQuantity <= 0) return removeCartItem(cart, rowKey);
  if (!Number.isSafeInteger(normalizedQuantity)) return cart;
  return cart.map((item) => item.rowKey === rowKey ? { ...item, quantity: normalizedQuantity } : item);
}

export function calculateCartTotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => {
    if (
      typeof item.price !== 'number' ||
      !Number.isFinite(item.price) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0
    ) return sum;
    const total = sum + item.price * item.quantity;
    return Number.isFinite(total) ? total : sum;
  }, 0);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartNotice, setCartNotice] = useState<CartNotice | null>(null);
  const loaded = useRef(false);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const nextNoticeId = useRef(0);

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY)
      .then((stored) => {
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setCart(parsed
            .filter((item) => item && typeof item.rowKey === 'string')
            .map((item) => ({
              ...item,
              quantity: Number.isSafeInteger(Number(item.quantity)) && Number(item.quantity) > 0
                ? Number(item.quantity)
                : 1,
              price: typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : null,
            }))
          );
        }
      })
      .catch(() => setStorageWarning('Saved cart could not be loaded.'))
      .finally(() => { loaded.current = true; setCartHydrated(true); });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const snapshot = JSON.stringify(cart);
    saveQueue.current = saveQueue.current.then(async () => {
      try {
        await AsyncStorage.setItem(CART_KEY, snapshot);
      } catch {
        setStorageWarning('Could not save the cart. It will be kept until this app closes.');
      }
    });
  }, [cart]);

  useEffect(() => {
    if (!cartNotice) return;
    const timer = setTimeout(() => setCartNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [cartNotice]);

  const addToCart = (product: Product) => {
    setCart((current) => addCartItem(current, product));
    setCartNotice({
      id: ++nextNoticeId.current,
      message: `${product.name || 'Product'} added to cart`,
    });
  };
  const dismissCartNotice = () => setCartNotice(null);
  const removeFromCart = (rowKey: string) =>
    setCart((current) => removeCartItem(current, rowKey));
  const changeQuantity = (rowKey: string, quantity: number) =>
    setCart((current) => changeCartQuantity(current, rowKey, quantity));
  const total = useMemo(() => calculateCartTotal(cart), [cart]);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      changeQuantity,
      total,
      storageWarning,
      cartHydrated,
      cartNotice,
      dismissCartNotice,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
