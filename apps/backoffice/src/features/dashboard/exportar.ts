import dayjs from "dayjs";
import { API_URL } from "../../lib/api";
import { t, type I18nKey } from "../../i18n";
import { queryDashboard } from "./consulta";
import {
  describirZona,
  descripcionPeriodo,
  formatearEntero,
  formatearFecha,
  formatearTasa,
  formatearToneladas,
} from "./formato";
import type { Dashboard, FiltrosDashboard } from "./types";

/** Etiqueta en español de un valor de enum del backend (tipo de carga, rubro, ...). */
export function etiqueta(
  grupo: "cargoTypes" | "sectors" | "infractionTypes",
  valor: string,
): string {
  const texto = t(`dashboard.${grupo}.${valor}` as I18nKey);
  return texto ?? valor;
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
 * CSV generado por el backend (GET /dashboard/csv) con los mismos filtros.
 * Se baja con fetch y no con un link para mandar la cookie de sesión y el
 * header que exige el backend, y para poder mostrar el error si falla.
 */
export async function exportarCsv(filtros: FiltrosDashboard, dashboard: Dashboard) {
  const qs = queryDashboard(filtros);
  const respuesta = await fetch(`${API_URL}/dashboard/csv${qs ? `?${qs}` : ""}`, {
    credentials: "include",
    headers: { "X-Requested-With": "cargauy" },
  });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  const { desde, hasta } = dashboard.filtros;
  descargar(await respuesta.blob(), `dashboard_${desde}_${hasta}.csv`);
}

// Azul institucional (primary-6 del tema)
const AZUL: [number, number, number] = [37, 65, 142];

/**
 * PDF armado en el navegador con los datos ya cargados: filtros, indicadores
 * y una tabla por sección. jsPDF se carga recién al exportar.
 */
export async function exportarPdf(dashboard: Dashboard) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margen = 40;
  let y = margen;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...AZUL);
  doc.text(t("dashboard.pdf.title"), margen, y + 10);
  y += 30;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90);
  doc.text(
    t("dashboard.pdf.generated", {
      fecha: dayjs(dashboard.generado).format("DD/MM/YYYY HH:mm"),
    }),
    margen,
    y,
  );
  y += 16;

  const { filtros } = dashboard;
  const estilos = {
    margin: { left: margen, right: margen },
    styles: { font: "helvetica", fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: AZUL, textColor: 255 },
    alternateRowStyles: { fillColor: [244, 246, 251] as [number, number, number] },
  };
  const siguiente = () =>
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 18;

  autoTable(doc, {
    ...estilos,
    startY: y,
    head: [[t("dashboard.pdf.filters"), ""]],
    body: [
      [
        t("dashboard.pdf.period"),
        `${formatearFecha(filtros.desde)} – ${formatearFecha(filtros.hasta)}`,
      ],
      [
        t("dashboard.pdf.cargoTypes"),
        filtros.tiposCarga.length
          ? filtros.tiposCarga.map((c) => etiqueta("cargoTypes", c)).join(", ")
          : t("dashboard.pdf.allCargoTypes"),
      ],
      [
        t("dashboard.pdf.originZone"),
        filtros.zonaOrigen ? describirZona(filtros.zonaOrigen) : t("dashboard.filters.zoneAll"),
      ],
      [
        t("dashboard.pdf.destinationZone"),
        filtros.zonaDestino ? describirZona(filtros.zonaDestino) : t("dashboard.filters.zoneAll"),
      ],
    ],
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 140 } },
  });

  const { empresas, vehiculos, infracciones } = dashboard;
  autoTable(doc, {
    ...estilos,
    startY: siguiente(),
    head: [[t("dashboard.pdf.indicator"), t("dashboard.pdf.value")]],
    body: [
      [
        t("dashboard.kpi.companies"),
        `${formatearEntero(empresas.habilitados)} ${t("dashboard.kpi.companiesDetail", {
          total: formatearEntero(empresas.registrados),
        })}`,
      ],
      [
        t("dashboard.kpi.vehicles"),
        `${formatearEntero(vehiculos.habilitados)} ${t("dashboard.kpi.vehiclesDetail", {
          total: formatearEntero(vehiculos.registrados),
        })}`,
      ],
      [t("dashboard.pdf.totalTrips"), formatearEntero(dashboard.viajes)],
      [t("dashboard.pdf.totalTons"), formatearToneladas(dashboard.pesoKg)],
      [t("dashboard.infractions.detected"), formatearEntero(infracciones.detectadas)],
      [
        t("dashboard.kpi.rate"),
        `${formatearTasa(infracciones.tasaConfirmacion)} (${t("dashboard.kpi.rateDetail", {
          confirmadas: formatearEntero(infracciones.confirmadas),
          detectadas: formatearEntero(infracciones.detectadas),
        })})`,
      ],
    ],
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 140 } },
  });
  doc.setFontSize(8);
  doc.setTextColor(110);
  doc.text(
    t("dashboard.kpi.asOf", { fecha: formatearFecha(dashboard.fechaHabilitacion) }),
    margen,
    siguiente() - 8,
  );

  autoTable(doc, {
    ...estilos,
    startY: siguiente() + 4,
    head: [
      [
        `${t("dashboard.pdf.tripsByPeriod")} (${t(
          dashboard.granularidad === "DIA"
            ? "dashboard.trips.byDay"
            : dashboard.granularidad === "SEMANA"
              ? "dashboard.trips.byWeek"
              : "dashboard.trips.byMonth",
        ).toLowerCase()})`,
        t("dashboard.trips.trips"),
        t("dashboard.trips.tons"),
      ],
    ],
    body: dashboard.viajesPorPeriodo.map((p) => [
      descripcionPeriodo(p, dashboard.granularidad),
      formatearEntero(p.viajes),
      formatearToneladas(p.pesoKg),
    ]),
    columnStyles: { 1: { halign: "right" }, 2: { halign: "right" } },
  });

  autoTable(doc, {
    ...estilos,
    startY: siguiente(),
    head: [[t("dashboard.pdf.sector"), t("dashboard.trips.trips"), t("dashboard.trips.tons")]],
    body: dashboard.volumenPorRubro.map((r) => [
      etiqueta("sectors", r.rubro),
      formatearEntero(r.viajes),
      formatearToneladas(r.pesoKg),
    ]),
    columnStyles: { 1: { halign: "right" }, 2: { halign: "right" } },
  });

  autoTable(doc, {
    ...estilos,
    startY: siguiente(),
    head: [
      [
        t("dashboard.infractions.type"),
        t("dashboard.infractions.detected"),
        t("dashboard.infractions.confirmed"),
        t("dashboard.infractions.dismissed"),
        t("dashboard.infractions.inProgress"),
        t("dashboard.infractions.rate"),
      ],
    ],
    body: [
      ...dashboard.infraccionesPorTipo.map((i) => [
        etiqueta("infractionTypes", i.tipo),
        formatearEntero(i.detectadas),
        formatearEntero(i.confirmadas),
        formatearEntero(i.desestimadas),
        formatearEntero(i.enProceso),
        formatearTasa(i.tasaConfirmacion),
      ]),
    ],
    foot: [
      [
        t("dashboard.infractions.total"),
        formatearEntero(infracciones.detectadas),
        formatearEntero(infracciones.confirmadas),
        formatearEntero(infracciones.desestimadas),
        formatearEntero(infracciones.enProceso),
        formatearTasa(infracciones.tasaConfirmacion),
      ],
    ],
    footStyles: { fillColor: [226, 233, 241], textColor: 30, fontStyle: "bold" },
    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right" },
      5: { halign: "right" },
    },
  });
  if (infracciones.soloConGuia) {
    doc.setFontSize(8);
    doc.setTextColor(110);
    doc.text(t("dashboard.infractions.onlyWithGuide"), margen, siguiente() - 8);
  }

  const paginas = doc.getNumberOfPages();
  for (let n = 1; n <= paginas; n++) {
    doc.setPage(n);
    doc.setFontSize(8);
    doc.setTextColor(130);
    doc.text(
      t("dashboard.pdf.page", { n, total: paginas }),
      doc.internal.pageSize.getWidth() - margen,
      doc.internal.pageSize.getHeight() - 20,
      { align: "right" },
    );
  }

  doc.save(`dashboard_${filtros.desde}_${filtros.hasta}.pdf`);
}
