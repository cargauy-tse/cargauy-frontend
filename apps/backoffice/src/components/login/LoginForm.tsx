"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Paper, PasswordInput, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useLoginMutation } from "../../features/auth/authApi";
import { establecerSesion, selectSesion } from "../../features/auth/authSlice";
import { rutaInicio, type RolLogin } from "../../features/auth/types";
import { useAppDispatch, useAppSelector } from "../../lib/hooks";
import { t } from "../../i18n";

/** Mensaje del backend para errores 4xx; los 5xx y los de red muestran el texto genérico. */
function mensajeDeError(e: unknown): string {
  const { status, data } = (e ?? {}) as { status?: unknown; data?: { mensaje?: unknown } };
  if (typeof status === "number" && status < 500 && typeof data?.mensaje === "string") {
    return data.mensaje;
  }
  return "";
}

export function LoginForm({ rol }: { rol: RolLogin }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const sesion = useAppSelector(selectSesion);
  const [login, { isLoading }] = useLoginMutation();
  // undefined: sin error; string vacío: error sin mensaje del backend
  const [error, setError] = useState<string | undefined>(undefined);

  const form = useForm({
    initialValues: { ci: "", contrasenia: "" },
    validate: {
      ci: (v) => (v.trim() ? null : t("login.ciRequired")),
      contrasenia: (v) => (v ? null : t("login.passwordRequired")),
    },
  });

  useEffect(() => {
    if (sesion) router.replace(rutaInicio(sesion.rol));
  }, [sesion, router]);

  // Evita que queden datos de un login anterior al volver al formulario.
  useEffect(() => {
    form.reset();
    return () => form.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Paper withBorder shadow="sm" p="xl" radius="md" w="100%" maw={440} mx="auto">
      <form
        onSubmit={form.onSubmit(async (values) => {
          setError(undefined);
          try {
            const nueva = await login({
              ci: values.ci.trim(),
              contrasenia: values.contrasenia,
              rol,
            }).unwrap();
            form.reset();
            dispatch(establecerSesion(nueva));
          } catch (e) {
            setError(mensajeDeError(e));
          }
        })}
      >
        <Stack gap="lg">
          {error !== undefined && (
            <Alert color="red" title={t("login.errorTitle")}>
              {error || t("login.errorGeneric")}
            </Alert>
          )}
          <TextInput
            label={t("login.ci")}
            size="md"
            autoComplete="off"
            {...form.getInputProps("ci")}
          />
          <PasswordInput
            label={t("login.password")}
            size="md"
            autoComplete="new-password"
            {...form.getInputProps("contrasenia")}
          />
          <Button type="submit" size="md" loading={isLoading}>
            {t("login.submit")}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}
