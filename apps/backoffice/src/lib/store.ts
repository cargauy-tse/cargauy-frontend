import { configureStore } from "@reduxjs/toolkit";
import { auditoriaApi } from "../features/auditoria/auditoriaApi";
import { authApi } from "../features/auth/authApi";
import { authReducer } from "../features/auth/authSlice";
import { choferesApi } from "../features/choferes/choferesApi";
import { configuracionApi } from "../features/configuracion/configuracionApi";
import { dashboardApi } from "../features/dashboard/dashboardApi";
import { empresasApi } from "../features/empresas/empresasApi";
import { encargadosApi } from "../features/encargados/encargadosApi";
import { guiasApi } from "../features/guias/guiasApi";
import { infraccionesApi } from "../features/infracciones/infraccionesApi";
import { nodosApi } from "../features/nodos/nodosApi";
import { metricasApi } from "../features/metricas/metricasApi";
import { perfilApi } from "../features/perfil/perfilApi";
import { tareasApi } from "../features/tareas/tareasApi";
import { usuariosApi } from "../features/usuarios/usuariosApi";
import { vehiculosApi } from "../features/vehiculos/vehiculosApi";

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
      [empresasApi.reducerPath]: empresasApi.reducer,
      [encargadosApi.reducerPath]: encargadosApi.reducer,
      [choferesApi.reducerPath]: choferesApi.reducer,
      [vehiculosApi.reducerPath]: vehiculosApi.reducer,
      [guiasApi.reducerPath]: guiasApi.reducer,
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
        empresasApi.middleware,
        encargadosApi.middleware,
        choferesApi.middleware,
        vehiculosApi.middleware,
        guiasApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
