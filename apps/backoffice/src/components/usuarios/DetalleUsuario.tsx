"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ActionIcon, Alert, Avatar, Badge, Group, Menu, Skeleton, Stack, Title } from "@mantine/core";
import {
  IconArrowLeft,
  IconCalendar,
  IconDotsVertical,
  IconId,
  IconKey,
  IconMail,
  IconPencil,
  IconShield,
  IconShieldPlus,
  IconUserCheck,
  IconUserOff,
  IconUser,
} from "@tabler/icons-react";
import { BadgesRoles } from "./BadgesRoles";
import { useObtenerUsuarioQuery } from "../../features/usuarios/usuariosApi";
import { t } from "../../i18n";
import classes from "./DetalleUsuario.module.css";

function Dato({ icono, etiqueta, valor }: { icono: ReactNode; etiqueta: string; valor?: ReactNode }) {
  return (
    <div className={classes.item}>
      <dt>
        {icono}
        {etiqueta}
      </dt>
      <dd>{valor ?? <span className={classes.vacio}>{t("usuarios.detail.notAvailable")}</span>}</dd>
    </div>
  );
}

// Las fechas sin hora (yyyy-MM-dd) se interpretan como UTC; hay que formatearlas en UTC
// para que no se corran un día según la zona horaria. Los instantes se muestran en hora local.
function formatearFecha(iso?: string | null, soloFecha = false) {
  if (!iso) return undefined;
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? iso
    : fecha.toLocaleDateString("es-UY", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: soloFecha ? "UTC" : undefined,
      });
}

export function DetalleUsuario({ id }: { id: string }) {
  const { data: usuario, isLoading, isError, error } = useObtenerUsuarioQuery(id);
  const deBaja = usuario?.fechaBaja != null;
  const noEncontrado = isError && "status" in error && error.status === 404;

  return (
    <Stack gap="md" mt="md">
      <Link href="/usuarios" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("usuarios.detail.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado ? t("usuarios.detail.notFound") : t("usuarios.detail.error")}
        </Alert>
      )}

      {isLoading && <Skeleton height={320} radius="md" />}

      {usuario && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Avatar size={64} color="primary" variant="filled" name={`${usuario.nombre} ${usuario.apellido}`} />
            <div className={classes.heroInfo}>
              <Title order={2} size="h2" className={classes.nombre}>
                {usuario.nombre} {usuario.apellido}
              </Title>
              <Group gap="xs" mt={6}>
                <Badge variant="light" color={deBaja ? "red" : "green"} radius="sm">
                  {deBaja ? t("usuarios.detail.inactive") : t("usuarios.detail.active")}
                </Badge>
              </Group>
            </div>
            <Menu position="bottom-end" width={200} withinPortal>
              <Menu.Target>
                <ActionIcon
                  variant="subtle"
                  color="primary"
                  size="lg"
                  className={classes.menu}
                  aria-label={t("usuarios.detail.actionsMenu")}
                >
                  <IconDotsVertical size={22} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item
                  component={Link}
                  href={`/usuarios/${encodeURIComponent(usuario.id)}/estado`}
                  leftSection={
                    deBaja ? <IconUserCheck size={16} /> : <IconUserOff size={16} />
                  }
                >
                  {deBaja ? t("usuarios.detail.activate") : t("usuarios.detail.deactivate")}
                </Menu.Item>
                <Menu.Item
                  component={Link}
                  href={`/usuarios/${encodeURIComponent(usuario.id)}/modificar`}
                  leftSection={<IconPencil size={16} />}
                >
                  {t("usuarios.detail.modify")}
                </Menu.Item>
                <Menu.Item
                  component={Link}
                  href={`/usuarios/${encodeURIComponent(usuario.id)}/roles`}
                  leftSection={<IconShieldPlus size={16} />}
                >
                  {t("usuarios.detail.assignRoles")}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </header>

          <section className={classes.section} aria-labelledby="datos-personales">
            <h2 id="datos-personales" className={classes.sectionTitle}>
              {t("usuarios.detail.personalData")}
            </h2>
            <dl className={classes.grid}>
              <Dato icono={<IconId size={16} />} etiqueta={t("usuarios.detail.ci")} valor={usuario.ci} />
              <Dato icono={<IconUser size={16} />} etiqueta={t("usuarios.detail.name")} valor={usuario.nombre} />
              <Dato icono={<IconUser size={16} />} etiqueta={t("usuarios.detail.surname")} valor={usuario.apellido} />
              <Dato icono={<IconMail size={16} />} etiqueta={t("usuarios.detail.email")} valor={usuario.email} />
              <Dato
                icono={<IconCalendar size={16} />}
                etiqueta={t("usuarios.detail.birthDate")}
                valor={formatearFecha(usuario.fechaNacimiento, true)}
              />
            </dl>
          </section>

          <section className={classes.section} aria-labelledby="cuenta">
            <h2 id="cuenta" className={classes.sectionTitle}>
              {t("usuarios.detail.account")}
            </h2>
            <dl className={classes.grid}>
              <Dato
                icono={<IconShield size={16} />}
                etiqueta={t("usuarios.detail.status")}
                valor={deBaja ? t("usuarios.detail.inactive") : t("usuarios.detail.active")}
              />
              <Dato
                icono={<IconShield size={16} />}
                etiqueta={t("usuarios.detail.roles")}
                valor={
                  usuario.roles?.length ? (
                    <BadgesRoles roles={usuario.roles} />
                  ) : t("usuarios.detail.noRoles")
                }
              />
              <Dato
                icono={<IconKey size={16} />}
                etiqueta={t("usuarios.detail.access")}
                valor={usuario.tieneContrasenia ? t("usuarios.detail.accessPassword") : t("usuarios.detail.accessGubuy")}
              />
              <Dato
                icono={<IconCalendar size={16} />}
                etiqueta={t("usuarios.detail.createdAt")}
                valor={formatearFecha(usuario.creado)}
              />
              <Dato
                icono={<IconCalendar size={16} />}
                etiqueta={t("usuarios.detail.modifiedAt")}
                valor={formatearFecha(usuario.actualizado)}
              />
              {deBaja && (
                <Dato
                  icono={<IconCalendar size={16} />}
                  etiqueta={t("usuarios.detail.deactivatedAt")}
                  valor={formatearFecha(usuario.fechaBaja)}
                />
              )}
            </dl>
          </section>
        </article>
      )}
    </Stack>
  );
}
