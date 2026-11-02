"use client";

import { useState } from "react";
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Group,
  Menu,
  Modal,
  Select,
  Stack,
  Text,
  Tooltip,
  VisuallyHidden,
} from "@mantine/core";
import {
  IconDots,
  IconPencil,
  IconPlayerPlay,
  IconPlayerStop,
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import {
  useAccionNodoMutation,
  useEliminarNodoMutation,
  useListarNodosQuery,
} from "../../features/nodos/nodosApi";
import {
  colorEstado,
  etiquetaEstado,
  etiquetaTipo,
  formatearMomento,
  mensajeDeError,
} from "../../features/nodos/formato";
import {
  esControlable,
  TIPOS_NODO,
  type AccionNodo,
  type DetalleNodo,
  type TipoNodo,
} from "../../features/nodos/types";
import { t } from "../../i18n";
import { ConfiguracionChequeo } from "./ConfiguracionChequeo";
import { FormularioNodo } from "./FormularioNodo";

const TAMANIO_INICIAL = 10;

// El monitor del backend actualiza el estado solo; se refresca la tabla para verlo
const REFRESCO_MS = 15_000;

const OPCIONES_TIPO = TIPOS_NODO.map((tipo) => ({ value: tipo, label: etiquetaTipo(tipo) }));

function BadgeEstado({ nodo }: { nodo: DetalleNodo }) {
  const badge = (
    <Badge variant="light" color={colorEstado[nodo.estado]} radius="sm">
      {etiquetaEstado(nodo.estado)}
    </Badge>
  );
  return nodo.ultimoError ? (
    <Tooltip label={nodo.ultimoError} multiline w={320} withArrow>
      {badge}
    </Tooltip>
  ) : (
    badge
  );
}

type AccionesProps = {
  nodo: DetalleNodo;
  ocupado: boolean;
  onAccion: (nodo: DetalleNodo, accion: AccionNodo) => void;
  onEditar: (nodo: DetalleNodo) => void;
  onEliminar: (nodo: DetalleNodo) => void;
};

function AccionesNodo({ nodo, ocupado, onAccion, onEditar, onEliminar }: AccionesProps) {
  const controlable = esControlable(nodo.tipo);
  const sinControl = controlable ? undefined : t("nodos.actions.notControllable");
  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          color="gray"
          loading={ocupado}
          aria-label={t("nodos.actions.menu", { nombre: nodo.nombre })}
        >
          <IconDots size={18} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item
          leftSection={<IconPlayerPlay size={16} />}
          disabled={!controlable || nodo.estado === "ENCENDIDO"}
          title={sinControl}
          onClick={() => onAccion(nodo, "encender")}
        >
          {t("nodos.actions.turnOn")}
        </Menu.Item>
        <Menu.Item
          leftSection={<IconPlayerStop size={16} />}
          disabled={!controlable || nodo.estado === "APAGADO"}
          title={sinControl}
          onClick={() => onAccion(nodo, "apagar")}
        >
          {t("nodos.actions.turnOff")}
        </Menu.Item>
        <Menu.Item
          leftSection={<IconRefresh size={16} />}
          disabled={!controlable}
          title={sinControl}
          onClick={() => onAccion(nodo, "verificar")}
        >
          {t("nodos.actions.check")}
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item leftSection={<IconPencil size={16} />} onClick={() => onEditar(nodo)}>
          {t("nodos.actions.edit")}
        </Menu.Item>
        <Menu.Item c="red" leftSection={<IconTrash size={16} />} onClick={() => onEliminar(nodo)}>
          {t("nodos.actions.delete")}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

// DUMMY-NODO: fila de ejemplo para ver la tabla con datos. Borrar.
const NODO_DUMMY: DetalleNodo = {
  id: "dummy-tracking-1",
  tipo: "TRACKING",
  nombre: "tracking-montevideo",
  urlApi: "https://tracking-mvd.ejemplo.com.uy/api/v1",
  estado: "ENCENDIDO",
  ultimoChequeo: new Date(Date.now() - 45_000).toISOString(),
  ultimoError: null,
  ultimaActividad: new Date(Date.now() - 2 * 60_000).toISOString(),
  eventosUltimaHora: 1284,
  creado: "2026-10-15T14:30:00Z",
};
// FIN DUMMY-NODO

export function GestionNodos() {
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [tipo, setTipo] = useState<TipoNodo | null>(null);
  const { data, isFetching, isError } = useListarNodosQuery(
    { page: pagina, size: tamanio, tipo: tipo ?? undefined },
    { pollingInterval: REFRESCO_MS },
  );

  const [ejecutarAccion, { error: errorAccion, reset: limpiarErrorAccion }] = useAccionNodoMutation();
  const [eliminar, { isLoading: eliminando, error: errorEliminar, reset: limpiarErrorEliminar }] =
    useEliminarNodoMutation();
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [formulario, setFormulario] = useState<{ abierto: boolean; nodo: DetalleNodo | null }>({
    abierto: false,
    nodo: null,
  });
  const [aEliminar, setAEliminar] = useState<DetalleNodo | null>(null);

  const alAccion = async (nodo: DetalleNodo, accion: AccionNodo) => {
    limpiarErrorAccion();
    setOcupado(nodo.id);
    try {
      await ejecutarAccion({ id: nodo.id, accion });
    } finally {
      setOcupado(null);
    }
  };

  const alConfirmarEliminar = async () => {
    if (!aEliminar) return;
    const res = await eliminar(aEliminar.id);
    if (!("error" in res)) setAEliminar(null);
  };

  const columnas: ColumnaTabla<DetalleNodo>[] = [
    {
      clave: "nombre",
      encabezado: t("nodos.columns.name"),
      render: (n) => (
        <Text size="sm" fw={500} truncate="end" title={n.nombre}>
          {n.nombre}
        </Text>
      ),
    },
    { clave: "tipo", encabezado: t("nodos.columns.type"), render: (n) => etiquetaTipo(n.tipo) },
    {
      // No es un link: la API pide token, abrirla en el navegador no sirve
      clave: "url",
      encabezado: t("nodos.columns.url"),
      render: (n) => (
        <Tooltip label={n.urlApi} openDelay={300} withArrow>
          <Text size="sm" c="dimmed" ff="monospace" truncate="end">
            {n.urlApi.replace(/^https?:\/\//, "")}
          </Text>
        </Tooltip>
      ),
    },
    {
      clave: "estado",
      encabezado: t("nodos.columns.status"),
      render: (n) => <BadgeEstado nodo={n} />,
    },
    {
      clave: "ultimoChequeo",
      encabezado: t("nodos.columns.lastCheck"),
      render: (n) => <Text size="sm" style={{ whiteSpace: "nowrap" }}>{formatearMomento(n.ultimoChequeo)}</Text>,
    },
    {
      clave: "ultimaActividad",
      encabezado: t("nodos.columns.lastActivity"),
      render: (n) => <Text size="sm" style={{ whiteSpace: "nowrap" }}>{formatearMomento(n.ultimaActividad)}</Text>,
    },
    {
      clave: "eventos",
      encabezado: t("nodos.columns.eventsLastHour"),
      render: (n) => (
        <Text size="sm">
          {n.eventosUltimaHora == null ? "-" : n.eventosUltimaHora.toLocaleString("es-UY")}
        </Text>
      ),
    },
    {
      clave: "acciones",
      ancho: 56,
      encabezado: <VisuallyHidden>{t("nodos.columns.actions")}</VisuallyHidden>,
      render: (n) => (
        <AccionesNodo
          nodo={n}
          ocupado={ocupado === n.id}
          onAccion={alAccion}
          onEditar={(nodo) => setFormulario({ abierto: true, nodo })}
          onEliminar={(nodo) => {
            limpiarErrorEliminar();
            setAEliminar(nodo);
          }}
        />
      ),
    },
  ];

  return (
    <Stack gap="lg">
      <ConfiguracionChequeo />

      {errorAccion && (
        <Alert color="red" role="alert" withCloseButton onClose={limpiarErrorAccion}>
          {mensajeDeError(errorAccion)}
        </Alert>
      )}

      <TablaPaginada
        etiqueta={t("nodos.tableLabel")}
        columnas={columnas}
        filas={[NODO_DUMMY, ...(data?.contenido ?? [])] /* DUMMY-NODO */}
        obtenerClave={(n) => n.id}
        pagina={pagina}
        tamanio={tamanio}
        totalElementos={(data?.totalElementos ?? 0) + 1 /* DUMMY-NODO */}
        totalPaginas={Math.max(data?.totalPaginas ?? 0, 1) /* DUMMY-NODO */}
        onCambiarPagina={setPagina}
        onCambiarTamanio={(nuevo) => {
          setTamanio(nuevo);
          setPagina(1);
        }}
        filtrosActivos={tipo != null}
        filtros={
          <Select
            aria-label={t("nodos.table.filterType")}
            placeholder={t("nodos.table.allTypes")}
            data={OPCIONES_TIPO}
            value={tipo}
            onChange={(valor) => {
              setTipo(valor as TipoNodo | null);
              setPagina(1);
            }}
            clearable
            w={220}
          />
        }
        // Solo la primera carga: el refresco periódico no muestra el spinner
        cargando={false /* DUMMY-NODO: era isFetching && !data */}
        error={false /* DUMMY-NODO: era isError */}
        accionCrear={{
          texto: t("nodos.newNode"),
          onClick: () => setFormulario({ abierto: true, nodo: null }),
        }}
        textos={{
          vacio: t("nodos.table.empty"),
          sinResultados: t("nodos.table.noResults"),
          error: t("nodos.table.error"),
          filasPorPagina: t("nodos.table.rowsPerPage"),
          buscar: t("nodos.table.search"),
          mostrando: (from, to, total) => t("nodos.table.showing", { from, to, total }),
        }}
      />

      <FormularioNodo
        abierto={formulario.abierto}
        nodo={formulario.nodo}
        onCerrar={() => setFormulario({ abierto: false, nodo: null })}
      />

      <Modal opened={aEliminar != null} onClose={() => setAEliminar(null)} title={t("nodos.delete.title")} centered>
        <Stack gap="md">
          {errorEliminar && (
            <Alert color="red" role="alert">
              {mensajeDeError(errorEliminar)}
            </Alert>
          )}
          <Text size="sm">{t("nodos.delete.body", { nombre: aEliminar?.nombre ?? "" })}</Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setAEliminar(null)}>
              {t("nodos.delete.cancel")}
            </Button>
            <Button color="red" loading={eliminando} onClick={alConfirmarEliminar}>
              {t("nodos.delete.confirm")}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
