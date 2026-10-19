import type { Coordenada } from "./types";

export type Localidad = { nombre: string } & Coordenada;

/**
 * Localidades sugeridas para origen y destino, con las coordenadas
 * aproximadas de su centro. Elegir una completa las coordenadas; el usuario
 * puede escribir otro lugar y ajustarlas a mano.
 */
export const LOCALIDADES: readonly Localidad[] = [
  { nombre: "Montevideo", latitud: -34.9058, longitud: -56.1913 },
  { nombre: "Artigas", latitud: -30.4, longitud: -56.4667 },
  { nombre: "Bella Unión", latitud: -30.25, longitud: -57.6 },
  { nombre: "Canelones", latitud: -34.5228, longitud: -56.2778 },
  { nombre: "Carmelo", latitud: -34.0, longitud: -58.2833 },
  { nombre: "Chuy", latitud: -33.6971, longitud: -53.4616 },
  { nombre: "Colonia del Sacramento", latitud: -34.4626, longitud: -57.84 },
  { nombre: "Dolores", latitud: -33.5333, longitud: -58.2167 },
  { nombre: "Durazno", latitud: -33.3806, longitud: -56.5236 },
  { nombre: "Florida", latitud: -34.0956, longitud: -56.2142 },
  { nombre: "Fray Bentos", latitud: -33.1325, longitud: -58.2956 },
  { nombre: "Las Piedras", latitud: -34.7302, longitud: -56.2192 },
  { nombre: "Maldonado", latitud: -34.9, longitud: -54.95 },
  { nombre: "Melo", latitud: -32.3667, longitud: -54.1833 },
  { nombre: "Mercedes", latitud: -33.2524, longitud: -58.0305 },
  { nombre: "Minas", latitud: -34.3667, longitud: -55.2333 },
  { nombre: "Nueva Palmira", latitud: -33.8833, longitud: -58.4167 },
  { nombre: "Pando", latitud: -34.7172, longitud: -55.9584 },
  { nombre: "Paysandú", latitud: -32.3214, longitud: -58.0756 },
  { nombre: "Río Branco", latitud: -32.5972, longitud: -53.3833 },
  { nombre: "Rivera", latitud: -30.9053, longitud: -55.5508 },
  { nombre: "Rocha", latitud: -34.4833, longitud: -54.3333 },
  { nombre: "Salto", latitud: -31.3833, longitud: -57.9667 },
  { nombre: "San José de Mayo", latitud: -34.3375, longitud: -56.7136 },
  { nombre: "Tacuarembó", latitud: -31.7333, longitud: -55.9833 },
  { nombre: "Treinta y Tres", latitud: -33.2333, longitud: -54.3833 },
  { nombre: "Trinidad", latitud: -33.5165, longitud: -56.8996 },
  { nombre: "Young", latitud: -32.6833, longitud: -57.6333 },
];

export function buscarLocalidad(nombre: string): Localidad | undefined {
  const buscado = nombre.trim().toLocaleLowerCase("es");
  return LOCALIDADES.find((l) => l.nombre.toLocaleLowerCase("es") === buscado);
}
