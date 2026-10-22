import { useCallback } from "react";
import { FLUSH } from "redux-persist";
import { useAppDispatch } from "../../lib/hooks";
import { seleccionarEmpresa } from "./empresaActivaSlice";

// Cambia la empresa activa y vuelve al inicio con una carga completa, para que nunca
// quede en pantalla contenido (ej. el detalle de un vehículo) de la empresa anterior.
export function useCambiarEmpresa() {
  const dispatch = useAppDispatch();

  return useCallback(
    async (id: string | null) => {
      dispatch(seleccionarEmpresa(id));
      // la persistencia es asíncrona: se espera a que la selección quede guardada antes de recargar
      const resultados: Promise<unknown>[] = [];
      dispatch({ type: FLUSH, result: (r: Promise<unknown>) => resultados.push(r) });
      await Promise.all(resultados).catch(() => undefined);
      window.location.assign("/");
    },
    [dispatch],
  );
}
