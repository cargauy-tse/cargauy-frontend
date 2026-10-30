import { Avatar } from "@mantine/core";
import { IconCpu } from "@tabler/icons-react";
import type { Autor } from "../../features/infracciones/types";
import { t } from "../../i18n";
import classes from "./DetalleInfraccion.module.css";

/** 12345678 -> 1.234.567-8; si no tiene el formato esperado se muestra tal cual. */
function formatearCi(ci: string): string {
  const digitos = ci.replace(/\D/g, "");
  if (digitos.length < 7 || digitos.length > 8) return ci;
  const cuerpo = digitos.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${cuerpo}-${digitos.slice(-1)}`;
}

function iniciales(autor: Autor): string {
  return `${autor.nombre.charAt(0)}${autor.apellido.charAt(0)}`.toUpperCase();
}

/**
 * Firma al pie de la evidencia, el descargo o la resolución: quién la hizo y
 * cuándo. Sin autor es el sistema (la evidencia siempre la genera la detección automática).
 */
export function Autoria({ autor, accion }: { autor: Autor | null; accion: string }) {
  return (
    <div className={classes.autoria}>
      {autor ? (
        <Avatar size={34} radius="xl" color="primary" variant="light" aria-hidden>
          {iniciales(autor)}
        </Avatar>
      ) : (
        <Avatar size={34} radius="xl" color="gray" variant="light" aria-hidden>
          <IconCpu size={18} stroke={1.6} />
        </Avatar>
      )}
      <div className={classes.autoriaTexto}>
        <span className={classes.autoriaAccion}>{accion}</span>
        <span>
          <span className={classes.autoriaNombre}>
            {autor ? `${autor.nombre} ${autor.apellido}` : t("infracciones.detalle.autoria.sistema")}
          </span>
          {autor && (
            <span className={classes.autoriaCi}>
              {" · "}
              {t("infracciones.detalle.autoria.ci", { ci: formatearCi(autor.ci) })}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
