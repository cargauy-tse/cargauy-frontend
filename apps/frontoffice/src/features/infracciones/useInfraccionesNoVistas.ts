import { useMemo } from "react";
import { useAppSelector } from "../../lib/hooks";
import { selectEmpresaActivaId } from "../empresas/empresaActivaSlice";
import { useListarNotificacionesNoLeidasQuery } from "./infraccionesApi";

/** Infracciones de la empresa activa con notificación sin leer del usuario (las "no vistas"). */
export function useInfraccionesNoVistas(opciones?: { skip?: boolean }) {
  const { data } = useListarNotificacionesNoLeidasQuery(undefined, { skip: opciones?.skip });
  const empresaId = useAppSelector(selectEmpresaActivaId);
  return useMemo(
    () => new Map((data ?? []).filter((n) => n.empresaId === empresaId).map((n) => [n.infraccionId, n.id])),
    [data, empresaId],
  );
}
