"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Skeleton, Stack, TextInput, Title } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconDeviceFloppy, IconX, IconCalendar } from "@tabler/icons-react";
import {
  useModificarUsuarioMutation,
  useObtenerUsuarioQuery,
} from "../../features/usuarios/usuariosApi";
import type { ErrorApi } from "../../features/auth/types";
import { t } from "../../i18n";
import classes from "./ModificarUsuario.module.css";

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  return data?.mensaje ?? t("usuarios.modify.errorGeneric");
}

export function ModificarUsuario({ id }: { id: string }) {
  const router = useRouter();
  const rutaDetalle = `/usuarios/${encodeURIComponent(id)}`;
  const { data: usuario, isLoading, isError, error: errorCarga } = useObtenerUsuarioQuery(id);
  const [modificar, { isLoading: guardando, error: errorGuardado }] = useModificarUsuarioMutation();
  const noEncontrado = isError && "status" in errorCarga && errorCarga.status === 404;

  const form = useForm({
    initialValues: { ci: "", nombre: "", apellido: "", email: "", fechaNacimiento: "" },
    validate: {
      ci: (v) => {
        const ci = v.replace(/\D/g, "");
        if (!v.trim()) return t("usuarios.modify.ciRequired");
        return ci.length >= 6 && ci.length <= 8 ? null : t("usuarios.modify.ciInvalid");
      },
      nombre: (v) => (v.trim() ? null : t("usuarios.modify.nameRequired")),
      apellido: (v) => (v.trim() ? null : t("usuarios.modify.surnameRequired")),
      email: (v) => {
        if (!v.trim()) return t("usuarios.modify.emailRequired");
        return /^\S+@\S+\.\S+$/.test(v.trim()) ? null : t("usuarios.modify.emailInvalid");
      },
      fechaNacimiento: (v) => {
        if (!v) return t("usuarios.modify.birthDateRequired");
        return v > new Date().toISOString().slice(0, 10) ? t("usuarios.modify.birthDateInvalid") : null;
      },
    },
  });

  const { setValues, resetDirty } = form;
  useEffect(() => {
    if (!usuario) return;
    const valores = {
      ci: usuario.ci,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      fechaNacimiento: usuario.fechaNacimiento?.slice(0, 10) ?? "",
    };
    setValues(valores);
    resetDirty(valores);
  }, [usuario, setValues, resetDirty]);

  return (
    <Stack gap="md" mt="md">
      <Link href={rutaDetalle} className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("usuarios.modify.cancel")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado ? t("usuarios.detail.notFound") : t("usuarios.detail.error")}
        </Alert>
      )}

      {isLoading && <Skeleton height={420} radius="md" />}

      {usuario && (
        <form
          className={classes.card}
          noValidate
          onSubmit={form.onSubmit(async (values) => {
            const res = await modificar({
              id,
              ci: values.ci.trim(),
              nombre: values.nombre.trim(),
              apellido: values.apellido.trim(),
              email: values.email.trim(),
              fechaNacimiento: values.fechaNacimiento,
            });
            if (!("error" in res)) router.push(rutaDetalle);
          })}
        >
          <header className={classes.header}>
            <Title order={1} size="h2" className={classes.titulo}>
              {t("usuarios.modify.title")}
            </Title>
            <p className={classes.subtitulo}>{t("usuarios.modify.subtitle")}</p>
          </header>

          <section className={classes.section} aria-labelledby="datos-personales">
            <h2 id="datos-personales" className={classes.sectionTitle}>
              {t("usuarios.detail.personalData")}
            </h2>
            <Stack gap="lg">
              {errorGuardado && (
                <Alert color="red" title={t("usuarios.modify.errorTitle")} role="alert">
                  {mensajeDeError(errorGuardado)}
                </Alert>
              )}
              <div className={classes.grid}>
                <TextInput
                  label={t("usuarios.detail.ci")}
                  withAsterisk
                  inputMode="numeric"
                  autoComplete="off"
                  {...form.getInputProps("ci")}
                />
                <DateInput
                  rightSection={<IconCalendar size={18} />}
                  label={t("usuarios.detail.birthDate")}
                  valueFormat="DD/MM/YYYY"
                  withAsterisk
                  maxDate={new Date()}
                  {...form.getInputProps("fechaNacimiento")}
                />
                <TextInput
                  label={t("usuarios.detail.name")}
                  withAsterisk
                  autoComplete="off"
                  {...form.getInputProps("nombre")}
                />
                <TextInput
                  label={t("usuarios.detail.surname")}
                  withAsterisk
                  autoComplete="off"
                  {...form.getInputProps("apellido")}
                />
                <TextInput
                  label={t("usuarios.detail.email")}
                  type="email"
                  withAsterisk
                  autoComplete="off"
                  {...form.getInputProps("email")}
                />
              </div>
            </Stack>
          </section>

          <footer className={classes.footer}>
            <Button
              component={Link}
              href={rutaDetalle}
              variant="default"
              leftSection={<IconX size={16} />}
            >
              {t("usuarios.modify.cancel")}
            </Button>
            <Button type="submit" loading={guardando} leftSection={<IconDeviceFloppy size={16} />}>
              {t("usuarios.modify.save")}
            </Button>
          </footer>
        </form>
      )}
    </Stack>
  );
}
