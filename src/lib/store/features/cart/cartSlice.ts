import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem, ProductItem } from "@/types/store";
import type { RootState } from "@/lib/store/store";

export interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  activeCategoryFilter: string | null;
  lastAddedId: string | null;
}

const initialState: CartState = {
  items: [],
  isCartOpen: false,
  isSearchOpen: false,
  activeCategoryFilter: null,
  lastAddedId: null,
};

function computeBulkDiscountPercent(totalUnits: number): number {
  if (totalUnits >= 10) return 30;
  if (totalUnits >= 5) return 20;
  if (totalUnits >= 2) return 15;
  return 0;
}

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItemToCart: (
      state,
      action: PayloadAction<{ product: ProductItem; quantity?: number }>
    ) => {
      const { product, quantity = 1 } = action.payload;
      const qtyToAdd = Math.max(1, quantity);
      const existing = state.items.find(
        (entry) => entry.product.id === product.id
      );

      if (existing) {
        existing.quantity += qtyToAdd;
      } else {
        state.items.push({ product, quantity: qtyToAdd });
      }
      state.lastAddedId = product.id;
    },
    clearLastAddedId: (state, action: PayloadAction<string>) => {
      if (state.lastAddedId === action.payload) {
        state.lastAddedId = null;
      }
    },
    updateItemQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter(
          (entry) => entry.product.id !== productId
        );
      } else {
        const target = state.items.find(
          (entry) => entry.product.id === productId
        );
        if (target) {
          target.quantity = quantity;
        }
      }
    },
    removeItemFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (entry) => entry.product.id !== action.payload
      );
    },
    clearCartItems: (state) => {
      state.items = [];
    },
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isCartOpen = action.payload;
    },
    setSearchOpen: (state, action: PayloadAction<boolean>) => {
      state.isSearchOpen = action.payload;
    },
    setActiveCategoryFilter: (state, action: PayloadAction<string | null>) => {
      state.activeCategoryFilter = action.payload;
    },
  },
});

export const {
  addItemToCart,
  clearLastAddedId,
  updateItemQuantity,
  removeItemFromCart,
  clearCartItems,
  setCartOpen,
  setSearchOpen,
  setActiveCategoryFilter,
} = cartSlice.actions;

export const selectCartState = (state: RootState) => state.cart;

export const selectCartSummary = createSelector([selectCartState], (cart) => {
  const totalItems = cart.items.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = cart.items.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const discountPercent = computeBulkDiscountPercent(totalItems);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const finalTotal = subtotal - discountAmount;

  return {
    totalItems,
    subtotal,
    discountPercent,
    discountAmount,
    finalTotal,
  };
});

export default cartSlice.reducer;
