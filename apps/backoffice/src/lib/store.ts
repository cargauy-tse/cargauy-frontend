import { configureStore } from "@reduxjs/toolkit";
import { auditoriaApi } from "../features/auditoria/auditoriaApi";
import { authApi } from "../features/auth/authApi";
import { authReducer } from "../features/auth/authSlice";
import { configuracionApi } from "../features/configuracion/configuracionApi";
import { dashboardApi } from "../features/dashboard/dashboardApi";
import { infraccionesApi } from "../features/infracciones/infraccionesApi";
import { nodosApi } from "../features/nodos/nodosApi";
import { metricasApi } from "../features/metricas/metricasApi";
import { perfilApi } from "../features/perfil/perfilApi";
import { tareasApi } from "../features/tareas/tareasApi";
import { usuariosApi } from "../features/usuarios/usuariosApi";

// Store por request: evita compartir estado entre usuarios en el servidor.
export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      [authApi.reducerPath]: authApi.reducer,
      [auditoriaApi.reducerPath]: auditoriaApi.reducer,
      [configuracionApi.reducerPath]: configuracionApi.reducer,
      [usuariosApi.reducerPath]: usuariosApi.reducer,
      [perfilApi.reducerPath]: perfilApi.reducer,
      [dashboardApi.reducerPath]: dashboardApi.reducer,
      [infraccionesApi.reducerPath]: infraccionesApi.reducer,
      [nodosApi.reducerPath]: nodosApi.reducer,
      [tareasApi.reducerPath]: tareasApi.reducer,
      [metricasApi.reducerPath]: metricasApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        authApi.middleware,
        auditoriaApi.middleware,
        configuracionApi.middleware,
        usuariosApi.middleware,
        perfilApi.middleware,
        dashboardApi.middleware,
        infraccionesApi.middleware,
        nodosApi.middleware,
        tareasApi.middleware,
        metricasApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
