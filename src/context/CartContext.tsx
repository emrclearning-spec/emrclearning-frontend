import React, { createContext, useCallback, useContext, useState } from 'react';
import { AccessFormat, CartItem } from '../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';

interface CartContextValue {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addItem: (courseId: string, format: AccessFormat) => void;
  removeItem: (courseId: string) => void;
  updateFormat: (courseId: string, format: AccessFormat) => void;
  clearCart: () => void;
}

const DEFAULT_CART: CartItem[] = [
  { courseId: 'crs-2', format: 'online' },
  { courseId: 'crs-3', format: 'offline' },
];

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.CART, DEFAULT_CART));
  const [isCartOpen, setIsCartOpen] = useState(false);

  const persist = (next: CartItem[]) => {
    setItems(next);
    writeStorage(STORAGE_KEYS.CART, next);
  };

  const addItem = useCallback((courseId: string, format: AccessFormat) => {
    setItems((prev) => {
      const exists = prev.find((i) => i.courseId === courseId);
      const next = exists
        ? prev.map((i) => (i.courseId === courseId ? { ...i, format } : i))
        : [...prev, { courseId, format }];
      writeStorage(STORAGE_KEYS.CART, next);
      return next;
    });
  }, []);

  const removeItem = useCallback((courseId: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.courseId !== courseId);
      writeStorage(STORAGE_KEYS.CART, next);
      return next;
    });
  }, []);

  const updateFormat = useCallback((courseId: string, format: AccessFormat) => {
    setItems((prev) => {
      const next = prev.map((i) => (i.courseId === courseId ? { ...i, format } : i));
      writeStorage(STORAGE_KEYS.CART, next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    persist([]);
  }, []);

  return (
    <CartContext.Provider
      value={{ items, isCartOpen, setIsCartOpen, addItem, removeItem, updateFormat, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
