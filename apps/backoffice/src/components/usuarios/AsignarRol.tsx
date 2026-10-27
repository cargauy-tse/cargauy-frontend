"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, PasswordInput, Select, Skeleton, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconInfoCircle, IconShieldPlus, IconX } from "@tabler/icons-react";
import {
  useAsignarRolMutation,
  useListarEmpresasActivasQuery,
  useObtenerUsuarioQuery,
} from "../../features/usuarios/usuariosApi";
import { opcionesRoles, ROLES_GUBUY, ROLES_INTERNO } from "../../features/usuarios/roles";
import type { DetalleUsuario, Rol } from "../../features/usuarios/types";
import type { ErrorApi } from "../../features/auth/types";
import { t } from "../../i18n";
import classes from "./CrearUsuario.module.css";

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  return data?.mensaje ?? t("usuarios.assignRole.errorGeneric");
}

const requiereEmpresa = (rol: string) => rol === "CHOFER" || rol === "ENCARGADO_EMPRESA";
const esInterno = (rol: string) => rol === "ADMINISTRADOR" || rol === "AUTORIDAD";

const opcionesPara = (usuario: DetalleUsuario) =>
  opcionesRoles([...ROLES_INTERNO, ...ROLES_GUBUY]).map((o) => ({
    ...o,
    disabled: !requiereEmpresa(o.value) && (usuario.roles ?? []).includes(o.value),
  }));

export function AsignarRol({ id }: { id: string }) {
  const { bfcacheId } = useRouter();
  const { data: usuario, isLoading, isError, error } = useObtenerUsuarioQuery(id);
  const noEncontrado = isError && "status" in error && error.status === 404;

  return (
    <Stack gap="md" mt="md">
      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado ? t("usuarios.detail.notFound") : t("usuarios.detail.error")}
        </Alert>
      )}

      {isLoading && <Skeleton height={320} radius="md" />}

      {usuario && <FormularioAsignarRol key={bfcacheId} usuario={usuario} />}
    </Stack>
  );
}

function FormularioAsignarRol({ usuario }: { usuario: DetalleUsuario }) {
  const router = useRouter();
  const rutaDetalle = `/usuarios/${encodeURIComponent(usuario.id)}`;
  const [asignar, { isLoading: guardando, error: errorGuardado }] = useAsignarRolMutation();
  const { data: empresas = [], isLoading: cargandoEmpresas, isError: errorEmpresas } = useListarEmpresasActivasQuery();
  const pideContrasenia = (rol: string) => esInterno(rol) && !usuario.tieneContrasenia;

  const form = useForm({
    initialValues: { rol: "" as Rol | "", empresaId: "", password: "", confirmarPassword: "" },
    validate: {
      rol: (v) => (v ? null : t("usuarios.assignRole.rolRequired")),
      empresaId: (v, values) => (requiereEmpresa(values.rol) && !v ? t("usuarios.create.empresaRequired") : null),
      password: (v, values) => {
        if (!pideContrasenia(values.rol)) return null;
        if (!v) return t("usuarios.create.passwordRequired");
        return v.length < 8 ? t("usuarios.create.passwordShort") : null;
      },
      confirmarPassword: (v, values) =>
        pideContrasenia(values.rol) && v !== values.password ? t("usuarios.create.passwordMismatch") : null,
    },
  });
  const { rol } = form.values;

  return (
    <>
      <Text c="dimmed">
        {t("usuarios.assignRole.subtitle", { nombre: `${usuario.nombre} ${usuario.apellido}` })}
      </Text>

      <form
        className={classes.card}
        noValidate
        onSubmit={form.onSubmit(async (values) => {
          const rolElegido = values.rol as Rol;
          const res = await asignar({
            id: usuario.id,
            rol: rolElegido,
            ...(requiereEmpresa(rolElegido) ? { empresaId: values.empresaId } : {}),
            ...(pideContrasenia(rolElegido) ? { contrasenia: values.password } : {}),
          });
          if (!("error" in res)) router.push(rutaDetalle);
        })}
      >
        <section className={classes.section}>
          <Stack gap="lg">
            {errorGuardado && (
              <Alert color="red" title={t("usuarios.assignRole.errorTitle")} role="alert">
                {mensajeDeError(errorGuardado)}
              </Alert>
            )}
            {errorEmpresas && requiereEmpresa(rol) && (
              <Alert color="red" role="alert">
                {t("usuarios.create.empresasError")}
              </Alert>
            )}
            <Stack gap="md">
              <Select
                label={t("usuarios.assignRole.rolLabel")}
                placeholder={t("usuarios.assignRole.rolPlaceholder")}
                withAsterisk
                allowDeselect={false}
                data={opcionesPara(usuario)}
                {...form.getInputProps("rol")}
                onChange={(v) => {
                  form.setFieldValue("rol", (v ?? "") as Rol | "");
                  if (!requiereEmpresa(v ?? "")) form.setFieldValue("empresaId", "");
                  if (!pideContrasenia(v ?? "")) {
                    form.setFieldValue("password", "");
                    form.setFieldValue("confirmarPassword", "");
                  }
                }}
              />
              {requiereEmpresa(rol) && (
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

        {pideContrasenia(rol) && (
          <section className={classes.section} aria-labelledby="acceso">
            <h2 id="acceso" className={classes.sectionTitle}>
              {t("usuarios.assignRole.passwordSection")}
            </h2>
            <Stack gap="lg">
              <Alert color="blue" variant="light" icon={<IconInfoCircle size={18} />}>
                {t("usuarios.assignRole.passwordNotice")}
              </Alert>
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
            </Stack>
          </section>
        )}

        <footer className={classes.footer}>
          <Button component={Link} href={rutaDetalle} variant="default" leftSection={<IconX size={16} />}>
            {t("usuarios.assignRole.cancel")}
          </Button>
          <Button type="submit" loading={guardando} leftSection={<IconShieldPlus size={16} />}>
            {t("usuarios.assignRole.save")}
          </Button>
        </footer>
      </form>
    </>
  );
}
