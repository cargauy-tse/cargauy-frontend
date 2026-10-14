"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Button, Group, Menu } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import type { ResumenUsuario } from "../../features/usuarios/types";
import { BadgesRoles } from "./BadgesRoles";
import { useListarUsuariosQuery } from "../../features/usuarios/usuariosApi";
import { t } from "../../i18n";

const TAMANIO_INICIAL = 10;

const columnas: ColumnaTabla<ResumenUsuario>[] = [
  { clave: "ci", encabezado: t("usuarios.columns.ci"), render: (u) => u.ci },
  { clave: "nombre", encabezado: t("usuarios.columns.name"), render: (u) => u.nombre },
  { clave: "apellido", encabezado: t("usuarios.columns.surname"), render: (u) => u.apellido },
  {
    clave: "roles",
    encabezado: t("usuarios.columns.roles"),
    render: (u) =>
      u.roles?.length ? (
        <BadgesRoles roles={u.roles} gap={4} />
      ) : (
        "-"
      ),
  },
  {
    clave: "estado",
    encabezado: t("usuarios.columns.status"),
    render: (u) => (
      <Badge variant="light" color={u.fechaBaja != null ? "red" : "green"} radius="sm">
        {u.fechaBaja != null ? t("usuarios.detail.inactive") : t("usuarios.detail.active")}
      </Badge>
    ),
  },
];

export function GestionUsuarios() {
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const { data, isFetching, isError } = useListarUsuariosQuery({
    page: pagina,
    size: tamanio,
  });

  return (
    <>
      <Group justify="flex-end" my="md">
        <Menu position="bottom-end" withinPortal>
          <Menu.Target>
            <Button leftSection={<IconPlus size={18} />}>{t("usuarios.newUser")}</Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item component={Link} href="/usuarios/crear/gubuy">{t("usuarios.newGubuy")}</Menu.Item>
            <Menu.Item component={Link} href="/usuarios/crear/interno">{t("usuarios.newInternal")}</Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>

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
        onCambiarTamanio={(nuevo) => {
          setTamanio(nuevo);
          setPagina(1);
        }}
        onClickFila={(u) => router.push(`/usuarios/${encodeURIComponent(u.id)}`)}
        cargando={isFetching}
        error={isError}
        textos={{
          vacio: t("usuarios.table.empty"),
          error: t("usuarios.table.error"),
          filasPorPagina: t("usuarios.table.rowsPerPage"),
          mostrando: (from, to, total) => t("usuarios.table.showing", { from, to, total }),
        }}
      />
    </>
  );
}
