"use client";

import { useEffect } from "react";
import { Alert, Button, Group, Modal, Select, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import {
  useCrearNodoMutation,
  useModificarNodoMutation,
} from "../../features/nodos/nodosApi";
import { etiquetaTipo, mensajeDeError } from "../../features/nodos/formato";
import { PATRON_NOMBRE, TIPOS_NODO, type DetalleNodo, type TipoNodo } from "../../features/nodos/types";
import { t } from "../../i18n";

type Props = {
  abierto: boolean;
  onCerrar: () => void;
  /** Si viene, se edita ese nodo; si no, se da de alta uno nuevo. */
  nodo?: DetalleNodo | null;
};

type Valores = { tipo: TipoNodo; nombre: string; urlApi: string };

const OPCIONES_TIPO = TIPOS_NODO.map((tipo) => ({ value: tipo, label: etiquetaTipo(tipo) }));

export function FormularioNodo({ abierto, onCerrar, nodo }: Props) {
  const [crear, estadoCrear] = useCrearNodoMutation();
  const [modificar, estadoModificar] = useModificarNodoMutation();
  const guardando = estadoCrear.isLoading || estadoModificar.isLoading;
  const error = nodo ? estadoModificar.error : estadoCrear.error;

  const form = useForm<Valores>({
    initialValues: { tipo: "TRACKING", nombre: "", urlApi: "" },
    validate: {
      nombre: (v) =>
        !v.trim() ? t("nodos.form.required") : PATRON_NOMBRE.test(v.trim()) ? null : t("nodos.form.invalidName"),
      urlApi: (v) =>
        !v.trim() ? t("nodos.form.required") : /^https?:\/\/\S+$/i.test(v.trim()) ? null : t("nodos.form.invalidUrl"),
    },
  });

  // Al abrir, carga el nodo a editar (o vacía el formulario para el alta)
  useEffect(() => {
    if (!abierto) return;
    form.setValues(
      nodo
        ? { tipo: nodo.tipo, nombre: nodo.nombre, urlApi: nodo.urlApi }
        : { tipo: "TRACKING", nombre: "", urlApi: "" },
    );
    form.resetDirty();
    estadoCrear.reset();
    estadoModificar.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, nodo]);

  const alEnviar = form.onSubmit(async ({ tipo, nombre, urlApi }) => {
    const datos = { nombre: nombre.trim(), urlApi: urlApi.trim() };
    const res = nodo ? await modificar({ id: nodo.id, ...datos }) : await crear({ tipo, ...datos });
    if (!("error" in res)) onCerrar();
  });

  return (
    <Modal
      opened={abierto}
      onClose={onCerrar}
      title={nodo ? t("nodos.form.editTitle", { nombre: nodo.nombre }) : t("nodos.form.createTitle")}
      size="lg"
      centered
    >
      <form onSubmit={alEnviar} noValidate>
        <Stack gap="md">
          {error && (
            <Alert color="red" role="alert">
              {mensajeDeError(error)}
            </Alert>
          )}
          <Select
            label={t("nodos.form.type")}
            description={t("nodos.form.typeDescription")}
            data={OPCIONES_TIPO}
            allowDeselect={false}
            disabled={!!nodo}
            {...form.getInputProps("tipo")}
          />
          <TextInput
            label={t("nodos.form.name")}
            description={t(`nodos.form.nameDescription.${form.values.tipo}`)}
            withAsterisk
            maxLength={100}
            autoComplete="off"
            {...form.getInputProps("nombre")}
          />
          <TextInput
            label={t("nodos.form.url")}
            description={t(`nodos.form.urlDescription.${form.values.tipo}`)}
            withAsterisk
            maxLength={500}
            autoComplete="off"
            placeholder="https://"
            {...form.getInputProps("urlApi")}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onCerrar}>
              {t("nodos.form.cancel")}
            </Button>
            <Button type="submit" loading={guardando}>
              {nodo ? t("nodos.form.save") : t("nodos.form.create")}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
