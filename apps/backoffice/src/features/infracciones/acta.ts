import { API_URL } from "../../lib/api";

/** El nombre que manda el backend en Content-Disposition (lo expone el CORS). */
function nombreArchivo(respuesta: Response, id: string): string {
  const disposicion = respuesta.headers.get("Content-Disposition") ?? "";
  const nombre = /filename="?([^";]+)"?/i.exec(disposicion)?.[1];
  return nombre ?? `acta-infraccion-${id.slice(0, 8)}.pdf`;
}

function descargar(blob: Blob, nombre: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Acta de la infracción en PDF (GET /infracciones/{id}/acta). Se baja con
 * fetch y no con un link para mandar la cookie de sesión y el header que
 * exige el backend, y para poder mostrar el error si falla.
 */
export async function descargarActa(id: string) {
  const respuesta = await fetch(`${API_URL}/infracciones/${encodeURIComponent(id)}/acta`, {
    credentials: "include",
    headers: { "X-Requested-With": "cargauy" },
  });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  descargar(await respuesta.blob(), nombreArchivo(respuesta, id));
}
