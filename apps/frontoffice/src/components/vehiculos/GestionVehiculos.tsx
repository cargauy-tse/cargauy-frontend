"use client";

import { useState } from "react";
import { useDebouncedValue } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import type { ResumenVehiculo } from "../../features/vehiculos/types";
import { useListarVehiculosQuery } from "../../features/vehiculos/vehiculosApi";
import { t } from "../../i18n";

const TAMANIO_INICIAL = 10;

export const columnas: ColumnaTabla<ResumenVehiculo>[] = [
  { clave: "matricula", encabezado: t("vehiculos.columns.plate"), render: (v) => v.matricula },
  { clave: "marca", encabezado: t("vehiculos.columns.brand"), render: (v) => v.marca },
  { clave: "modelo", encabezado: t("vehiculos.columns.model"), render: (v) => v.modelo },
  {
    clave: "capacidad",
   
    encabezado: t("vehiculos.columns.capacity"),
    render: (v) => v.capacidad,
  },
];

export function GestionVehiculos() {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  const [empresaPrevia, setEmpresaPrevia] = useState(empresa?.id);

  // al cambiar de empresa se vuelve a la primera página
  if (empresa?.id !== empresaPrevia) {
    setEmpresaPrevia(empresa?.id);
    setPagina(1);
  }

  const { data, isFetching, isError } = useListarVehiculosQuery(
    { empresaId: empresa?.id ?? "", page: pagina, size: tamanio, search: busquedaDiferida },
    { skip: !empresa },
  );

  return (
    <TablaPaginada
        etiqueta={t("vehiculos.tableLabel")}
        columnas={columnas}
        filas={data?.contenido ?? []}
        obtenerClave={(v) => v.id}
        pagina={pagina}
        tamanio={tamanio}
        totalElementos={data?.totalElementos ?? 0}
        totalPaginas={data?.totalPaginas ?? 0}
        onCambiarPagina={setPagina}
        onCambiarTamanio={(nuevo) => {
          setTamanio(nuevo);
          setPagina(1);
        }}
        onClickFila={(v) => router.push(`/vehiculos/${encodeURIComponent(v.id)}`)}
        accionModificar={{
          texto: t("vehiculos.detail.modify"),
          describirFila: (v) => v.matricula,
          onClick: (v) => router.push(`/vehiculos/${encodeURIComponent(v.id)}/modificar`),
        }}
        busqueda={busqueda}
        onCambiarBusqueda={(valor) => {
          setBusqueda(valor);
          setPagina(1);
        }}
        cargando={isFetching || !empresa}
        error={isError}
        accionCrear={{ texto: t("vehiculos.newVehicle"), onClick: () => router.push("/vehiculos/crear") }}
        textos={{
          vacio: t("vehiculos.table.empty"),
          sinResultados: t("vehiculos.table.noResults"),
          error: t("vehiculos.table.error"),
          filasPorPagina: t("vehiculos.table.rowsPerPage"),
          buscar: t("vehiculos.table.search"),
          mostrando: (from, to, total) => t("vehiculos.table.showing", { from, to, total }),
        }}
    />
  );
}
