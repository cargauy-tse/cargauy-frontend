import { labels } from "./labels";
import classes from "./Logo.module.css";

type Variante = "oscuro" | "claro";

const COLORES: Record<Variante, { izquierda: string; derecha: string; tapa: string; lineas: string }> = {
  // sobre el azul del encabezado y el pie
  oscuro: { izquierda: "#ffffff", derecha: "#a6b6e0", tapa: "#63b2ff", lineas: "#ffffff" },
  // sobre fondo blanco
  claro: { izquierda: "#25418e", derecha: "#162755", tapa: "#0099ff", lineas: "#25418e" },
};

/** Isotipo de carga.uy: una caja con líneas de velocidad (la carga en camino). */
export function Isotipo({ tamanio, variante = "oscuro" }: { tamanio: number; variante?: Variante }) {
  const c = COLORES[variante];
  return (
    <svg
      width={tamanio}
      height={tamanio}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      className={classes.isotipo}
    >
      <g stroke={c.lineas} strokeWidth={5} strokeLinecap="round">
        <line x1={6} y1={50} x2={20} y2={50} />
        <line x1={2} y1={64} x2={20} y2={64} />
        <line x1={10} y1={78} x2={20} y2={78} />
      </g>
      <polygon points="68,20 104,39 68,58 32,39" fill={c.tapa} />
      <polygon points="32,39 68,58 68,100 32,81" fill={c.izquierda} />
      <polygon points="68,58 104,39 104,81 68,100" fill={c.derecha} />
      <polyline
        points="50,29.5 86,48.5 86,62"
        fill="none"
        stroke="#ffffff"
        strokeWidth={5}
        strokeLinejoin="round"
        opacity={0.9}
      />
    </svg>
  );
}

/**
 * Isotipo + "carga.uy" con el dominio resaltado. El texto es el nombre
 * accesible del enlace que lo contiene; el dibujo queda oculto a los lectores.
 */
export function Logo({ tamanio, variante = "oscuro" }: { tamanio: number; variante?: Variante }) {
  const punto = labels.brand.lastIndexOf(".");
  return (
    <span className={classes.logo} data-variante={variante}>
      <Isotipo tamanio={tamanio} variante={variante} />
      <span>
        {labels.brand.slice(0, punto)}
        <span className={classes.dominio}>{labels.brand.slice(punto)}</span>
      </span>
    </span>
  );
}
