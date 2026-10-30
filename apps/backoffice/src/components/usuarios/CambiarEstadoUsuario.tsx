"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Skeleton, Stack, Text, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconAlertTriangle, IconInfoCircle, IconUserCheck, IconUserOff, IconX } from "@tabler/icons-react";
import {
  useDarDeAltaUsuarioMutation,
  useDarDeBajaUsuarioMutation,
  useObtenerUsuarioQuery,
} from "../../features/usuarios/usuariosApi";
import type { ErrorApi } from "../../features/auth/types";
import { t } from "../../i18n";
import classes from "./CambiarEstadoUsuario.module.css";

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  return data?.mensaje ?? t("usuarios.status.errorGeneric");
}

export function CambiarEstadoUsuario({ id }: { id: string }) {
  const router = useRouter();
  const rutaDetalle = `/usuarios/${encodeURIComponent(id)}`;
  const { data: usuario, isLoading, isError, error: errorCarga } = useObtenerUsuarioQuery(id);
  const [darDeBaja, { isLoading: dandoDeBaja, error: errorBaja }] = useDarDeBajaUsuarioMutation();
  const [darDeAlta, { isLoading: dandoDeAlta, error: errorAlta }] = useDarDeAltaUsuarioMutation();
  const noEncontrado = isError && "status" in errorCarga && errorCarga.status === 404;

  const deBaja = usuario?.fechaBaja != null;
  const palabra = deBaja ? t("usuarios.status.activateWord") : t("usuarios.status.deactivateWord");
  const errorGuardado = errorBaja ?? errorAlta;

  const form = useForm({
    initialValues: { confirmacion: "" },
    validate: {
      confirmacion: (v) =>
        v.trim().toUpperCase() === palabra ? null : `${t("usuarios.status.wordMismatch")} ${palabra}.`,
    },
  });

  return (
    <>
      <Title order={1}>
        {!usuario
          ? t("usuarios.status.title")
          : deBaja
            ? t("usuarios.status.activateTitle")
            : t("usuarios.status.deactivateTitle")}
      </Title>

      <Stack gap="md" mt="md">
        {usuario && (
          <Text c="dimmed">
            {t(deBaja ? "usuarios.status.activateSubtitle" : "usuarios.status.deactivateSubtitle", {
              nombre: `${usuario.nombre} ${usuario.apellido}`,
            })}
          </Text>
        )}

        {isError && (
          <Alert color="red" variant="light" radius="md" role="alert">
            {noEncontrado ? t("usuarios.detail.notFound") : t("usuarios.detail.error")}
          </Alert>
        )}

        {isLoading && <Skeleton height={320} radius="md" />}

        {usuario && (
          <form
            className={classes.card}
            noValidate
            onSubmit={form.onSubmit(async () => {
              const res = await (deBaja ? darDeAlta(id) : darDeBaja(id));
              if (!("error" in res)) router.push(rutaDetalle);
            })}
          >
            <section className={classes.section} aria-labelledby="confirmar-estado">
              <h2 id="confirmar-estado" className={classes.sectionTitle}>
                {t("usuarios.status.confirmSection")}
              </h2>
              <Stack gap="lg">
                {errorGuardado && (
                  <Alert color="red" title={t("usuarios.status.errorTitle")} role="alert">
                    {mensajeDeError(errorGuardado)}
                  </Alert>
                )}

                <Alert
                  color="yellow"
                  variant="light"
                  radius="md"
                  className={classes.aviso}
                  icon={deBaja ? <IconInfoCircle size={20} /> : <IconAlertTriangle size={20} />}
                  title={t("usuarios.status.noticeTitle")}
                >
                  {deBaja ? t("usuarios.status.activateNotice") : t("usuarios.status.deactivateNotice")}
                </Alert>

                <div>
                  <Text size="sm" mb="xs">
                    {t("usuarios.status.typeWordPrefix")} <span className={classes.palabra}>{palabra}</span>{" "}
                    {t("usuarios.status.typeWordSuffix")}
                  </Text>
                  <TextInput
                    aria-label={t("usuarios.status.wordLabel")}
                    placeholder={palabra}
                    withAsterisk
                    autoComplete="off"
                    maw={320}
                    {...form.getInputProps("confirmacion")}
                  />
                </div>
              </Stack>
            </section>

            <footer className={classes.footer}>
              <Button component={Link} href={rutaDetalle} variant="default" leftSection={<IconX size={16} />}>
                {t("usuarios.status.cancel")}
              </Button>
              <Button
                type="submit"
                color={deBaja ? undefined : "red"}
                loading={dandoDeBaja || dandoDeAlta}
                leftSection={deBaja ? <IconUserCheck size={16} /> : <IconUserOff size={16} />}
              >
                {deBaja ? t("usuarios.status.activateConfirm") : t("usuarios.status.deactivateConfirm")}
              </Button>
            </footer>
          </form>
        )}
      </Stack>
    </>
  );
}
