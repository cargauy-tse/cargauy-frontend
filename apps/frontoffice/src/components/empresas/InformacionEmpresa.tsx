"use client";

import { Skeleton } from "@mantine/core";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { DetalleEmpresa } from "./DetalleEmpresa";

/** Información de la empresa activa, para su encargado. */
export function InformacionEmpresa() {
  const { empresa } = useEmpresaActiva();
  if (!empresa) return <Skeleton height={240} radius="md" mt="md" />;
  return <DetalleEmpresa id={empresa.id} soloInformacion />;
}
