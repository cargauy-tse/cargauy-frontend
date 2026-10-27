import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "../features/auth/authApi";
import { authReducer } from "../features/auth/authSlice";
import { configuracionApi } from "../features/configuracion/configuracionApi";
import { dashboardApi } from "../features/dashboard/dashboardApi";
import { perfilApi } from "../features/perfil/perfilApi";
import { usuariosApi } from "../features/usuarios/usuariosApi";

// Store por request: evita compartir estado entre usuarios en el servidor.
export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      [authApi.reducerPath]: authApi.reducer,
      [configuracionApi.reducerPath]: configuracionApi.reducer,
      [usuariosApi.reducerPath]: usuariosApi.reducer,
      [perfilApi.reducerPath]: perfilApi.reducer,
      [dashboardApi.reducerPath]: dashboardApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        authApi.middleware,
        configuracionApi.middleware,
        usuariosApi.middleware,
        perfilApi.middleware,
        dashboardApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
