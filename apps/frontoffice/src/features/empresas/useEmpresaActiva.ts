import { useMisEmpresasQuery } from "../guias/guiasApi";
import { useAppSelector } from "../../lib/hooks";
import { selectEmpresaActivaId } from "./empresaActivaSlice";

export function useEmpresaActiva(opciones?: { skip?: boolean }) {
  const consulta = useMisEmpresasQuery(undefined, { skip: opciones?.skip });
  const id = useAppSelector(selectEmpresaActivaId);
  const activas = consulta.data?.filter((e) => !e.fechaBaja) ?? [];
  const empresa = activas.find((e) => e.id === id) ?? null;
  return { consulta, activas, empresa };
}
