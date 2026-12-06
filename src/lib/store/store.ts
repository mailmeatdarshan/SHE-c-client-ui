import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/lib/store/features/auth/authSlice";
import cartReducer from "@/lib/store/features/cart/cartSlice";
import { authApi } from "@/lib/store/services/authApi";
import { catalogApi } from "@/lib/store/services/catalogApi";

export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      cart: cartReducer,
      [authApi.reducerPath]: authApi.reducer,
      [catalogApi.reducerPath]: catalogApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(authApi.middleware, catalogApi.middleware),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
