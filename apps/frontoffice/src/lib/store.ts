import { configureStore } from "@reduxjs/toolkit";
import { FLUSH, PAUSE, PERSIST, persistReducer, PURGE, REGISTER, REHYDRATE } from "redux-persist";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";
import { authApi } from "../features/auth/authApi";
import { authReducer } from "../features/auth/authSlice";
import { empresaActivaReducer } from "../features/empresas/empresaActivaSlice";
import { choferesApi } from "../features/choferes/choferesApi";
import { empresasApi } from "../features/empresas/empresasApi";
import { guiasApi } from "../features/guias/guiasApi";
import { perfilApi } from "../features/perfil/perfilApi";
import { vehiculosApi } from "../features/vehiculos/vehiculosApi";

// localStorage solo existe en el navegador; en el servidor se usa un storage vacío.
const storage =
  typeof window === "undefined"
    ? { getItem: async () => null, setItem: async (_: string, v: string) => v, removeItem: async () => {} }
    : createWebStorage("local");

const empresaActivaPersistida = persistReducer(
  { key: "empresaActiva", storage },
  empresaActivaReducer,
);

// Store por request: evita compartir estado entre usuarios en el servidor.
export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      empresaActiva: empresaActivaPersistida,
      [authApi.reducerPath]: authApi.reducer,
      [guiasApi.reducerPath]: guiasApi.reducer,
      [empresasApi.reducerPath]: empresasApi.reducer,
      [vehiculosApi.reducerPath]: vehiculosApi.reducer,
      [choferesApi.reducerPath]: choferesApi.reducer,
      [perfilApi.reducerPath]: perfilApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
      }).concat(
        authApi.middleware,
        guiasApi.middleware,
        empresasApi.middleware,
        vehiculosApi.middleware,
        choferesApi.middleware,
        perfilApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
