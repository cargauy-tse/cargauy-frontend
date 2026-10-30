"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Select, Text } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { IconCalendar } from "@tabler/icons-react";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { BadgeAccion } from "./BadgeAccion";
import {
  useListarAuditoriaQuery,
  useListarEmpresasAuditoriaQuery,
} from "../../features/auditoria/auditoriaApi";
import { etiquetaAccion, etiquetaTipo, formatearMomento } from "../../features/auditoria/formato";
import { ACCIONES_AUDITORIA, type AccionAuditoria, type ResumenAuditoria } from "../../features/auditoria/types";
import { t } from "../../i18n";

const TAMANIO_INICIAL = 10;

const OPCIONES_ACCION = ACCIONES_AUDITORIA.map((a) => ({ value: a, label: etiquetaAccion(a) }));

const columnas: ColumnaTabla<ResumenAuditoria>[] = [
  {
    clave: "fecha",
    encabezado: t("auditoria.columns.date"),
    render: (r) => formatearMomento(r.timestamp),
  },
  {
    clave: "accion",
    encabezado: t("auditoria.columns.action"),
    render: (r) => <BadgeAccion accion={r.accion} />,
  },
  {
    clave: "infraccion",
    encabezado: t("auditoria.columns.infraction"),
    render: (r) => etiquetaTipo(r.tipo) ?? "-",
  },
  {
    clave: "empresa",
    encabezado: t("auditoria.columns.company"),
    render: (r) => r.empresaNombre ?? "-",
  },
  {
    clave: "usuario",
    encabezado: t("auditoria.columns.user"),
    render: (r) =>
      r.usuarioNombre ?? (
        <Text span c="dimmed" fs="italic" size="sm">
          {t("auditoria.system")}
        </Text>
      ),
  },
];

export function PistaAuditoria() {
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [accion, setAccion] = useState<AccionAuditoria | null>(null);
  const [empresaId, setEmpresaId] = useState<string | null>(null);
  // yyyy-MM-dd, como los espera el backend
  const [desde, setDesde] = useState<string | null>(null);
  const [hasta, setHasta] = useState<string | null>(null);

  const { data: empresas } = useListarEmpresasAuditoriaQuery();
  const opcionesEmpresa = (empresas ?? []).map((e) => ({ value: e.id, label: e.nombre }));

  const { data, isFetching, isError } = useListarAuditoriaQuery({
    page: pagina,
    size: tamanio,
    accion: accion ?? undefined,
    empresaId: empresaId ?? undefined,
    desde: desde ?? undefined,
    hasta: hasta ?? undefined,
  });

  // Cualquier cambio de filtro vuelve a la primera página
  const filtrar =
    <V,>(set: (v: V) => void) =>
    (valor: V) => {
      set(valor);
      setPagina(1);
    };

  return (
    <TablaPaginada
      etiqueta={t("auditoria.tableLabel")}
      columnas={columnas}
      filas={data?.contenido ?? []}
      obtenerClave={(r) => r.id}
      pagina={pagina}
      tamanio={tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={setPagina}
      filtrosActivos={accion != null || empresaId != null || desde != null || hasta != null}
      filtros={
        <>
          <Select
            aria-label={t("auditoria.filters.action")}
            placeholder={t("auditoria.filters.allActions")}
            data={OPCIONES_ACCION}
            value={accion}
            onChange={filtrar((v: string | null) => setAccion(v as AccionAuditoria | null))}
            renderOption={({ option }) => (
              <Badge variant="light" color="primary" radius="sm">
                {option.label}
              </Badge>
            )}
            clearable
            w={240}
          />
          <Select
            aria-label={t("auditoria.filters.company")}
            placeholder={t("auditoria.filters.allCompanies")}
            data={opcionesEmpresa}
            value={empresaId}
            onChange={filtrar(setEmpresaId)}
            searchable
            clearable
            nothingFoundMessage="-"
            w={240}
          />
          <DateInput
            aria-label={t("auditoria.filters.from")}
            placeholder={t("auditoria.filters.from")}
            valueFormat="DD/MM/YYYY"
            value={desde}
            onChange={filtrar(setDesde)}
            maxDate={hasta ?? undefined}
            leftSection={<IconCalendar size={16} stroke={1.6} />}
            clearable
            w={160}
          />
          <DateInput
            aria-label={t("auditoria.filters.to")}
            placeholder={t("auditoria.filters.to")}
            valueFormat="DD/MM/YYYY"
            value={hasta}
            onChange={filtrar(setHasta)}
            minDate={desde ?? undefined}
            leftSection={<IconCalendar size={16} stroke={1.6} />}
            clearable
            w={160}
          />
        </>
      }
      onCambiarTamanio={(nuevo) => {
        setTamanio(nuevo);
        setPagina(1);
      }}
      onClickFila={(r) => router.push(`/auditoria/infracciones/${encodeURIComponent(r.id)}`)}
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("auditoria.table.empty"),
        sinResultados: t("auditoria.table.noResults"),
        error: t("auditoria.table.error"),
        filasPorPagina: t("auditoria.table.rowsPerPage"),
        buscar: t("auditoria.table.search"),
        mostrando: (from, to, total) => t("auditoria.table.showing", { from, to, total }),
      }}
    />
  );
}
