import { configureStore } from "@reduxjs/toolkit";
import { FLUSH, PAUSE, PERSIST, persistReducer, PURGE, REGISTER, REHYDRATE } from "redux-persist";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";
import { authApi } from "../features/auth/authApi";
import { authReducer } from "../features/auth/authSlice";
import { empresaActivaReducer } from "../features/empresas/empresaActivaSlice";
import { choferesApi } from "../features/choferes/choferesApi";
import { encargadosApi } from "../features/encargados/encargadosApi";
import { empresasApi } from "../features/empresas/empresasApi";
import { guiasApi } from "../features/guias/guiasApi";
import { infraccionesApi } from "../features/infracciones/infraccionesApi";
import { perfilApi } from "../features/perfil/perfilApi";
import { publicoApi } from "../features/publico/publicoApi";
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
      [infraccionesApi.reducerPath]: infraccionesApi.reducer,
      [empresasApi.reducerPath]: empresasApi.reducer,
      [vehiculosApi.reducerPath]: vehiculosApi.reducer,
      [choferesApi.reducerPath]: choferesApi.reducer,
      [encargadosApi.reducerPath]: encargadosApi.reducer,
      [perfilApi.reducerPath]: perfilApi.reducer,
      [publicoApi.reducerPath]: publicoApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
      }).concat(
        authApi.middleware,
        guiasApi.middleware,
        infraccionesApi.middleware,
        empresasApi.middleware,
        vehiculosApi.middleware,
        choferesApi.middleware,
        encargadosApi.middleware,
        perfilApi.middleware,
        publicoApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
