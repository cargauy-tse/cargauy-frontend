import { createApi } from "@reduxjs/toolkit/query/react";
import type { DatosPerfil } from "@cargauy/perfil-usuario";
import { baseQueryAutenticada } from "../../lib/api";

/** Perfil del usuario de la sesión (GET /perfil): el usuario sale del token. */
export const perfilApi = createApi({
  reducerPath: "perfilApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (build) => ({
    obtenerPerfil: build.query<DatosPerfil, void>({
      query: () => "/perfil",
    }),
  }),
});

export const { useObtenerPerfilQuery } = perfilApi;
