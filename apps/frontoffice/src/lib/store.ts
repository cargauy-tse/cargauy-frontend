import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "../features/auth/authApi";
import { authReducer } from "../features/auth/authSlice";
import { empresaActivaReducer } from "../features/empresas/empresaActivaSlice";
import { empresasApi } from "../features/empresas/empresasApi";
import { guiasApi } from "../features/guias/guiasApi";

// Store por request: evita compartir estado entre usuarios en el servidor.
export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      empresaActiva: empresaActivaReducer,
      [authApi.reducerPath]: authApi.reducer,
      [guiasApi.reducerPath]: guiasApi.reducer,
      [empresasApi.reducerPath]: empresasApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(authApi.middleware, guiasApi.middleware, empresasApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
