import { useMemo } from "react";
import { useListarNotificacionesNoLeidasQuery } from "./infraccionesApi";

/** Infracciones con notificación sin leer del usuario (las "no vistas"). */
export function useInfraccionesNoVistas(opciones?: { skip?: boolean }) {
  const { data } = useListarNotificacionesNoLeidasQuery(undefined, { skip: opciones?.skip });
  return useMemo(() => new Map((data ?? []).map((n) => [n.infraccionId, n.id])), [data]);
}
