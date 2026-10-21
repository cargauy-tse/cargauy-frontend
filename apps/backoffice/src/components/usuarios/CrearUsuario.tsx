"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, MultiSelect, PasswordInput, Select, Stack, TextInput, Title } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconDeviceFloppy, IconX, IconCalendar } from "@tabler/icons-react";
import { useCrearUsuarioGubuyMutation, useCrearUsuarioMutation, useListarEmpresasActivasQuery } from "../../features/usuarios/usuariosApi";
import { opcionesRoles, ROLES_GUBUY, ROLES_INTERNO } from "../../features/usuarios/roles";
import type { RolGubuy, TipoUsuario } from "../../features/usuarios/types";
import type { ErrorApi } from "../../features/auth/types";
import { t } from "../../i18n";
import classes from "./CrearUsuario.module.css";

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  return data?.mensaje ?? t("usuarios.create.errorGeneric");
}

/** Códigos de conflicto del backend cuando el usuario ya tenía el rol: se muestran como aviso, no como error. */
const esAviso = (error: unknown) =>
  ((error as { data?: Partial<ErrorApi> } | undefined)?.data?.codigo ?? "").startsWith("YA_ES_");

/**
 * Con cacheComponents, Next mantiene la página montada (oculta) al salir de ella: la key
 * remonta el formulario vacío en cada navegación nueva, pero lo conserva al volver con atrás/adelante.
 */
export function CrearUsuario({ tipo }: { tipo: TipoUsuario }) {
  const { bfcacheId } = useRouter();
  return tipo === "INTERNO" ? <FormularioCrearUsuario key={bfcacheId} /> : <FormularioCrearGubuy key={bfcacheId} />;
}

const ciValida = (v: string) => {
  const ci = v.replace(/\D/g, "");
  if (!v.trim()) return t("usuarios.modify.ciRequired");
  return ci.length >= 6 && ci.length <= 8 ? null : t("usuarios.modify.ciInvalid");
};

function FormularioCrearGubuy() {
  const router = useRouter();
  const [crear, { isLoading: guardando, error: errorGuardado }] = useCrearUsuarioGubuyMutation();
  const { data: empresas = [], isLoading: cargandoEmpresas, isError: errorEmpresas } = useListarEmpresasActivasQuery();

  const form = useForm({
    initialValues: { rol: "" as RolGubuy | "", ci: "", empresaId: "" },
    validate: {
      rol: (v) => (v ? null : t("usuarios.create.tipoRequired")),
      ci: ciValida,
      empresaId: (v, values) => (values.rol && values.rol !== "FUNCIONARIO" && !v ? t("usuarios.create.empresaRequired") : null),
    },
  });
  const requiereEmpresa = form.values.rol !== "" && form.values.rol !== "FUNCIONARIO";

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
          const rol = values.rol as RolGubuy;
          const res = await crear({
            rol,
            ci: values.ci.trim(),
            ...(rol !== "FUNCIONARIO" ? { empresaId: values.empresaId } : {}),
          });
          if (!("error" in res)) router.push(`/usuarios/${encodeURIComponent(res.data.id)}`);
        })}
      >
        <header className={classes.header}>
          <Title order={1} size="h2" className={classes.titulo}>
            {t("usuarios.create.titleGubuy")}
          </Title>
          <p className={classes.subtitulo}>{t("usuarios.create.subtitleGubuy")}</p>
        </header>

        <section className={classes.section} aria-labelledby="datos-gubuy">
          <h2 id="datos-gubuy" className={classes.sectionTitle}>
            {t("usuarios.create.gubuySection")}
          </h2>
          <Stack gap="lg">
            {errorGuardado && (
              <Alert
                color={esAviso(errorGuardado) ? "yellow" : "red"}
                title={t(esAviso(errorGuardado) ? "usuarios.create.avisoTitle" : "usuarios.create.errorTitle")}
                role="alert"
              >
                {mensajeDeError(errorGuardado)}
              </Alert>
            )}
            {errorEmpresas && (
              <Alert color="red" role="alert">
                {t("usuarios.create.empresasError")}
              </Alert>
            )}
            <Stack gap="md">
              <Select
                label={t("usuarios.create.tipoLabel")}
                placeholder={t("usuarios.create.tipoPlaceholder")}
                withAsterisk
                allowDeselect={false}
                data={opcionesRoles(ROLES_GUBUY)}
                {...form.getInputProps("rol")}
                onChange={(v) => {
                  form.setFieldValue("rol", (v ?? "") as RolGubuy | "");
                  if (v === "FUNCIONARIO") form.setFieldValue("empresaId", "");
                }}
              />
              <TextInput
                label={t("usuarios.detail.ci")}
                withAsterisk
                inputMode="numeric"
                autoComplete="off"
                {...form.getInputProps("ci")}
              />
              {requiereEmpresa && (
                <Select
                  label={t("usuarios.create.empresaLabel")}
                  placeholder={t("usuarios.create.empresaPlaceholder")}
                  nothingFoundMessage={t("usuarios.create.empresaNoResults")}
                  withAsterisk
                  searchable
                  disabled={cargandoEmpresas}
                  data={empresas.map((e) => ({ value: e.id, label: e.nombre }))}
                  {...form.getInputProps("empresaId")}
                />
              )}
            </Stack>
          </Stack>
        </section>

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

function FormularioCrearUsuario() {
  const router = useRouter();
  const [crear, { isLoading: guardando, error: errorGuardado }] = useCrearUsuarioMutation();

  const form = useForm({
    initialValues: { ci: "", nombre: "", apellido: "", email: "", fechaNacimiento: "", roles: [] as string[], password: "", confirmarPassword: "" },
    validate: {
      ci: ciValida,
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
      roles: (v) => (v.length === 0 ? t("usuarios.create.rolesRequired") : null),
      password: (v) => {
        if (!v) return t("usuarios.create.passwordRequired");
        return v.length < 8 ? t("usuarios.create.passwordShort") : null;
      },
      confirmarPassword: (v, values) =>
        v !== values.password ? t("usuarios.create.passwordMismatch") : null,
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
            contrasenia: values.password,
          });
          if (!("error" in res)) router.push(`/usuarios/${encodeURIComponent(res.data.id)}`);
        })}
      >
        <header className={classes.header}>
          <Title order={1} size="h2" className={classes.titulo}>
            {t("usuarios.create.titleInternal")}
          </Title>
          <p className={classes.subtitulo}>{t("usuarios.create.subtitleInternal")}</p>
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
              <MultiSelect
                label={t("usuarios.create.rolesLabel")}
                placeholder={t("usuarios.create.rolesPlaceholder")}
                withAsterisk
                data={opcionesRoles(ROLES_INTERNO)}
                {...form.getInputProps("roles")}
              />
            </div>
          </Stack>
        </section>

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
