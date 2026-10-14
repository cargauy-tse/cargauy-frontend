import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "../features/auth/authApi";
import { authReducer } from "../features/auth/authSlice";
import { configuracionApi } from "../features/configuracion/configuracionApi";

// Store por request: evita compartir estado entre usuarios en el servidor.
export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      [authApi.reducerPath]: authApi.reducer,
      [configuracionApi.reducerPath]: configuracionApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(authApi.middleware, configuracionApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
