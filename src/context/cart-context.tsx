"use client";

import { useCallback, type ReactNode } from "react";
import {
  addItemToCart,
  clearCartItems,
  clearLastAddedId,
  removeItemFromCart,
  selectCartState,
  selectCartSummary,
  setActiveCategoryFilter as setActiveCategoryFilterAction,
  setCartOpen,
  setSearchOpen,
  updateItemQuantity,
} from "@/lib/store/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import type { ProductItem } from "@/types/store";

export function CartProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useCart() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector(selectCartState);
  const summary = useAppSelector(selectCartSummary);

  const addToCart = useCallback(
    (product: ProductItem, quantity = 1) => {
      dispatch(addItemToCart({ product, quantity }));
      window.setTimeout(() => {
        dispatch(clearLastAddedId(product.id));
      }, 1400);
    },
    [dispatch]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      dispatch(updateItemQuantity({ productId, quantity }));
    },
    [dispatch]
  );

  const removeItem = useCallback(
    (productId: string) => {
      dispatch(removeItemFromCart(productId));
    },
    [dispatch]
  );

  const clearCart = useCallback(() => {
    dispatch(clearCartItems());
  }, [dispatch]);

  const openCart = useCallback(() => {
    dispatch(setCartOpen(true));
  }, [dispatch]);

  const closeCart = useCallback(() => {
    dispatch(setCartOpen(false));
  }, [dispatch]);

  const openSearch = useCallback(() => {
    dispatch(setSearchOpen(true));
  }, [dispatch]);

  const closeSearch = useCallback(() => {
    dispatch(setSearchOpen(false));
  }, [dispatch]);

  const setActiveCategoryFilter = useCallback(
    (slug: string | null) => {
      dispatch(setActiveCategoryFilterAction(slug));
    },
    [dispatch]
  );

  return {
    items: cart.items,
    totalItems: summary.totalItems,
    subtotal: summary.subtotal,
    discountPercent: summary.discountPercent,
    discountAmount: summary.discountAmount,
    finalTotal: summary.finalTotal,
    isCartOpen: cart.isCartOpen,
    isSearchOpen: cart.isSearchOpen,
    activeCategoryFilter: cart.activeCategoryFilter,
    lastAddedId: cart.lastAddedId,
    openCart,
    closeCart,
    openSearch,
    closeSearch,
    setActiveCategoryFilter,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
