import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "@/lib/store/features/cart/cartSlice";
import { catalogApi } from "@/lib/store/services/catalogApi";

export const makeStore = () => {
  return configureStore({
    reducer: {
      cart: cartReducer,
      [catalogApi.reducerPath]: catalogApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(catalogApi.middleware),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
