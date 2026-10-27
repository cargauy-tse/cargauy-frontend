import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import { queryDashboard } from "./consulta";
import type { Dashboard, FiltrosDashboard } from "./types";

/** Dashboard de autoridades (GET /dashboard). */
export const dashboardApi = createApi({
  reducerPath: "dashboardApi",
  baseQuery: baseQueryAutenticada,
  // los indicadores cambian con la operativa: no se reusan mucho tiempo
  keepUnusedDataFor: 60,
  endpoints: (build) => ({
    obtenerDashboard: build.query<Dashboard, FiltrosDashboard>({
      query: (filtros) => {
        const qs = queryDashboard(filtros);
        return qs ? `/dashboard?${qs}` : "/dashboard";
      },
    }),
  }),
});

export const { useObtenerDashboardQuery } = dashboardApi;
