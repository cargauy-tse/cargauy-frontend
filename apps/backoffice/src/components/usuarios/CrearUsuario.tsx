"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, MultiSelect, PasswordInput, Stack, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconDeviceFloppy, IconX } from "@tabler/icons-react";
import { useCrearUsuarioMutation } from "../../features/usuarios/usuariosApi";
import { opcionesRoles, ROLES_GUBUY, ROLES_INTERNO } from "../../features/usuarios/roles";
import type { TipoUsuario } from "../../features/usuarios/types";
import type { ErrorApi } from "../../features/auth/types";
import { t } from "../../i18n";
import classes from "./CrearUsuario.module.css";

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  return data?.mensaje ?? t("usuarios.create.errorGeneric");
}

/**
 * Con cacheComponents, Next mantiene la página montada (oculta) al salir de ella: la key
 * remonta el formulario vacío en cada navegación nueva, pero lo conserva al volver con atrás/adelante.
 */
export function CrearUsuario({ tipo }: { tipo: TipoUsuario }) {
  const { bfcacheId } = useRouter();
  return <FormularioCrearUsuario key={bfcacheId} tipo={tipo} />;
}

function FormularioCrearUsuario({ tipo }: { tipo: TipoUsuario }) {
  const interno = tipo === "INTERNO";
  const router = useRouter();
  const [crear, { isLoading: guardando, error: errorGuardado }] = useCrearUsuarioMutation();

  const form = useForm({
    initialValues: { ci: "", nombre: "", apellido: "", email: "", fechaNacimiento: "", roles: [] as string[], password: "", confirmarPassword: "" },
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
      roles: (v) => (interno && v.length === 0 ? t("usuarios.create.rolesRequired") : null),
      password: (v) => {
        if (!interno) return null;
        if (!v) return t("usuarios.create.passwordRequired");
        return v.length < 8 ? t("usuarios.create.passwordShort") : null;
      },
      confirmarPassword: (v, values) =>
        interno && v !== values.password ? t("usuarios.create.passwordMismatch") : null,
    },
  });

  return (
    <Stack gap="md" mt="md">
      <Link href="/usuarios" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("usuarios.detail.back")}
        </span>
      </Link>

      <form
        className={classes.card}
        noValidate
        onSubmit={form.onSubmit(async (values) => {
          const res = await crear({
            ci: values.ci.trim(),
            nombre: values.nombre.trim(),
            apellido: values.apellido.trim(),
            email: values.email.trim(),
            fechaNacimiento: values.fechaNacimiento,
            roles: values.roles,
            ...(interno ? { contrasenia: values.password } : {}),
          });
          if (!("error" in res)) router.push(`/usuarios/${encodeURIComponent(res.data.id)}`);
        })}
      >
        <header className={classes.header}>
          <Title order={1} size="h2" className={classes.titulo}>
            {interno ? t("usuarios.create.titleInternal") : t("usuarios.create.titleGubuy")}
          </Title>
          <p className={classes.subtitulo}>{interno ? t("usuarios.create.subtitleInternal") : t("usuarios.create.subtitleGubuy")}</p>
        </header>

        <section className={classes.section} aria-labelledby="datos-personales">
          <h2 id="datos-personales" className={classes.sectionTitle}>
            {t("usuarios.detail.personalData")}
          </h2>
          <Stack gap="lg">
            {errorGuardado && (
              <Alert color="red" title={t("usuarios.create.errorTitle")} role="alert">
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
              <TextInput
                label={t("usuarios.detail.birthDate")}
                type="date"
                withAsterisk
                max={new Date().toISOString().slice(0, 10)}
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
              <MultiSelect
                label={t("usuarios.create.rolesLabel")}
                placeholder={t("usuarios.create.rolesPlaceholder")}
                withAsterisk={interno}
                data={opcionesRoles(interno ? ROLES_INTERNO : ROLES_GUBUY)}
                {...form.getInputProps("roles")}
              />
            </div>
          </Stack>
        </section>

        {interno && (
          <section className={classes.section} aria-labelledby="acceso">
            <h2 id="acceso" className={classes.sectionTitle}>
              {t("usuarios.create.accountSection")}
            </h2>
            <div className={classes.grid}>
              <PasswordInput
                label={t("usuarios.create.password")}
                withAsterisk
                autoComplete="new-password"
                {...form.getInputProps("password")}
              />
              <PasswordInput
                label={t("usuarios.create.passwordConfirm")}
                withAsterisk
                autoComplete="new-password"
                {...form.getInputProps("confirmarPassword")}
              />
            </div>
          </section>
        )}

        <footer className={classes.footer}>
          <Button component={Link} href="/usuarios" variant="default" leftSection={<IconX size={16} />}>
            {t("usuarios.create.cancel")}
          </Button>
          <Button type="submit" loading={guardando} leftSection={<IconDeviceFloppy size={16} />}>
            {t("usuarios.create.save")}
          </Button>
        </footer>
      </form>
    </Stack>
  );
}
