"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, ProductItem } from "@/types/store";

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  finalTotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  activeCategoryFilter: string | null;
  lastAddedId: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  setActiveCategoryFilter: (slug: string | null) => void;
  addToCart: (product: ProductItem, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function computeBulkDiscountPercent(totalUnits: number): number {
  if (totalUnits >= 10) return 30;
  if (totalUnits >= 5) return 20;
  if (totalUnits >= 2) return 15;
  return 0;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | null>(
    null
  );
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  const addToCart = useCallback((product: ProductItem, quantity = 1) => {
    const qtyToAdd = Math.max(1, quantity);
    setItems((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.product.id === product.id
            ? { ...entry, quantity: entry.quantity + qtyToAdd }
            : entry
        );
      }
      return [...prev, { product, quantity: qtyToAdd }];
    });
    setLastAddedId(product.id);
    window.setTimeout(() => {
      setLastAddedId((current) => (current === product.id ? null : current));
    }, 1400);
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((entry) => entry.product.id !== productId)
        : prev.map((entry) =>
            entry.product.id === productId ? { ...entry, quantity } : entry
          )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, entry) => sum + entry.quantity, 0);
    const subtotal = items.reduce(
      (sum, entry) => sum + entry.product.price * entry.quantity,
      0
    );
    const discountPercent = computeBulkDiscountPercent(totalItems);
    const discountAmount = Math.round((subtotal * discountPercent) / 100);
    const finalTotal = subtotal - discountAmount;

    return {
      items,
      totalItems,
      subtotal,
      discountPercent,
      discountAmount,
      finalTotal,
      isCartOpen,
      isSearchOpen,
      activeCategoryFilter,
      lastAddedId,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      setActiveCategoryFilter,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [
    items,
    isCartOpen,
    isSearchOpen,
    activeCategoryFilter,
    lastAddedId,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
