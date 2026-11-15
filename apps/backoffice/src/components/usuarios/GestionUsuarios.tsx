"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Select } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import type { EstadoUsuario, ResumenUsuario } from "../../features/usuarios/types";
import { BadgesRoles } from "./BadgesRoles";
import { useListarUsuariosQuery } from "../../features/usuarios/usuariosApi";
import { opcionesRoles, ROLES_GUBUY, ROLES_INTERNO } from "../../features/usuarios/roles";
import { t } from "../../i18n";

const TAMANIO_INICIAL = 10;

const OPCIONES_ROL = opcionesRoles([...ROLES_INTERNO, ...ROLES_GUBUY]);
const OPCIONES_ESTADO = [
  { value: "ACTIVO", label: t("usuarios.detail.active") },
  { value: "BAJA", label: t("usuarios.detail.inactive") },
];

const colorEstado = (estado: string) => (estado === "BAJA" ? "red" : "green");

const columnas: ColumnaTabla<ResumenUsuario>[] = [
  { clave: "ci", encabezado: t("usuarios.columns.ci"), render: (u) => u.ci },
  { clave: "nombre", encabezado: t("usuarios.columns.name"), render: (u) => u.nombre },
  { clave: "apellido", encabezado: t("usuarios.columns.surname"), render: (u) => u.apellido },
  {
    clave: "roles",
    encabezado: t("usuarios.columns.roles"),
    render: (u) =>
      u.roles?.length ? (
        <BadgesRoles roles={u.roles} gap={4} max={1} />
      ) : (
        "-"
      ),
  },
  {
    clave: "estado",
    encabezado: t("usuarios.columns.status"),
    render: (u) => (
      <Badge variant="light" color={colorEstado(u.fechaBaja != null ? "BAJA" : "ACTIVO")} radius="sm">
        {u.fechaBaja != null ? t("usuarios.detail.inactive") : t("usuarios.detail.active")}
      </Badge>
    ),
  },
];

export function GestionUsuarios() {
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [rol, setRol] = useState<string | null>(null);
  const [estado, setEstado] = useState<EstadoUsuario | null>(null);
  const rolSeleccionado = OPCIONES_ROL.find((o) => o.value === rol);
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  const { data, isFetching, isError } = useListarUsuariosQuery({
    page: pagina,
    size: tamanio,
    search: busquedaDiferida,
    rol: rol ?? undefined,
    estado: estado ?? undefined,
  });

  return (
    <TablaPaginada
        etiqueta={t("usuarios.tableLabel")}
        columnas={columnas}
        filas={data?.contenido ?? []}
        obtenerClave={(u) => u.id}
        pagina={pagina}
        tamanio={tamanio}
        totalElementos={data?.totalElementos ?? 0}
        totalPaginas={data?.totalPaginas ?? 0}
        onCambiarPagina={setPagina}
        busqueda={busqueda}
        onCambiarBusqueda={(valor) => {
          setBusqueda(valor);
          setPagina(1);
        }}
        filtrosActivos={rol != null || estado != null}
        filtros={
          <>
            <Select
              aria-label={t("usuarios.table.filterRole")}
              placeholder={t("usuarios.table.allRoles")}
              data={OPCIONES_ROL}
              value={rol}
              onChange={(valor) => {
                setRol(valor);
                setPagina(1);
              }}
              renderOption={({ option }) => (
                <Badge variant="light" color="primary" radius="sm">
                  {option.label}
                </Badge>
              )}
              leftSection={
                rolSeleccionado ? (
                  <Badge variant="light" color="primary" radius="sm">
                    {rolSeleccionado.label}
                  </Badge>
                ) : undefined
              }
              leftSectionWidth={rolSeleccionado ? rolSeleccionado.label.length * 8 + 30 : undefined}
              leftSectionPointerEvents="none"
              styles={{ input: rolSeleccionado ? { color: "transparent" } : undefined }}
              clearable
              w={280}
            />
            <Select
              aria-label={t("usuarios.table.filterStatus")}
              placeholder={t("usuarios.table.allStatuses")}
              data={OPCIONES_ESTADO}
              value={estado}
              onChange={(valor) => {
                setEstado(valor as EstadoUsuario | null);
                setPagina(1);
              }}
              renderOption={({ option }) => (
                <Badge variant="light" color={colorEstado(option.value)} radius="sm">
                  {option.label}
                </Badge>
              )}
              leftSection={
                estado ? (
                  <Badge variant="light" color={colorEstado(estado)} radius="sm">
                    {OPCIONES_ESTADO.find((o) => o.value === estado)?.label}
                  </Badge>
                ) : undefined
              }
              leftSectionWidth={estado ? (estado === "BAJA" ? 130 : 90) : undefined}
              leftSectionPointerEvents="none"
              styles={{ input: estado ? { color: "transparent" } : undefined }}
              clearable
              w={240}
            />
          </>
        }
        onCambiarTamanio={(nuevo) => {
          setTamanio(nuevo);
          setPagina(1);
        }}
        onClickFila={(u) => router.push(`/usuarios/${encodeURIComponent(u.id)}`)}
        accionModificar={{
          texto: t("usuarios.detail.modify"),
          describirFila: (u) => `${u.nombre} ${u.apellido}`,
          onClick: (u) => router.push(`/usuarios/${encodeURIComponent(u.id)}/modificar`),
        }}
        cargando={isFetching}
        error={isError}
        accionCrear={{
          texto: t("usuarios.newUser"),
          opciones: [
            { texto: t("usuarios.newGubuy"), onClick: () => router.push("/usuarios/crear/gubuy") },
            { texto: t("usuarios.newInternal"), onClick: () => router.push("/usuarios/crear/interno") },
          ],
        }}
        textos={{
          vacio: t("usuarios.table.empty"),
          sinResultados: t("usuarios.table.noResults"),
          error: t("usuarios.table.error"),
          filasPorPagina: t("usuarios.table.rowsPerPage"),
          buscar: t("usuarios.table.search"),
          mostrando: (from, to, total) => t("usuarios.table.showing", { from, to, total }),
        }}
    />
  );
}
