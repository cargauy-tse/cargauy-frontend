import type { ReactNode } from "react";
import { Alert, Avatar, Badge, Button, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import {
  IconCalendar,
  IconId,
  IconMail,
  IconShield,
  IconUser,
} from "@tabler/icons-react";
import { etiquetaRol, labels } from "./labels";
import classes from "./PerfilUsuario.module.css";

/** Respuesta de GET /perfil (DetalleUsuarioDto del backend; solo lo que usa la página). */
export type DatosPerfil = {
  ci: string;
  nombre: string;
  apellido: string;
  /** null si todavía no ingresó con gub.uy (lo dio de alta un funcionario). */
  email: string | null;
  /** yyyy-MM-dd. */
  fechaNacimiento: string;
  roles: string[];
};

export type PerfilUsuarioProps = {
  titulo: string;
  perfil?: DatosPerfil;
  cargando?: boolean;
  /** true si falló GET /perfil; se muestra un aviso con reintentar. */
  error?: boolean;
  onReintentar?: () => void;
  /** Rol con el que se inició esta sesión (de GET /auth/me). */
  rolSesion?: string;
  /** Secciones propias de la app (p. ej. las empresas del encargado). */
  children?: ReactNode;
};

function Dato({ icono, etiqueta, valor }: { icono: ReactNode; etiqueta: string; valor?: ReactNode }) {
  return (
    <div className={classes.item}>
      <dt>
        {icono}
        {etiqueta}
      </dt>
      <dd>{valor ?? <span className={classes.vacio}>{labels.notAvailable}</span>}</dd>
    </div>
  );
}

// yyyy-MM-dd se interpreta como UTC: se formatea en UTC para que no se corra un día
// según la zona horaria.
function formatearFecha(iso: string | null | undefined) {
  if (!iso) return undefined;
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleDateString("es-UY", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Sección con el mismo estilo que las del perfil, para que las apps agreguen las suyas. */
export function SeccionPerfil({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section className={classes.section} aria-labelledby={id}>
      <h2 id={id} className={classes.sectionTitle}>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

export function PerfilUsuario({
  titulo,
  perfil,
  cargando,
  error,
  onReintentar,
  rolSesion,
  children,
}: PerfilUsuarioProps) {
  return (
    <Stack gap="md">
      <Title order={1}>{titulo}</Title>

      {error && (
        <Alert color="red" variant="light" radius="md" role="alert">
          <Group justify="space-between" gap="sm">
            <Text size="sm">{labels.error}</Text>
            {onReintentar && (
              <Button size="xs" variant="light" color="red" onClick={onReintentar}>
                {labels.retry}
              </Button>
            )}
          </Group>
        </Alert>
      )}

      {cargando && !perfil && <Skeleton height={360} radius="md" />}

      {perfil && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Avatar
              size={64}
              color="primary"
              variant="filled"
              name={`${perfil.nombre} ${perfil.apellido}`}
              aria-hidden
            />
            <div className={classes.heroInfo}>
              <Title order={2} size="h2" className={classes.nombre}>
                {perfil.nombre} {perfil.apellido}
              </Title>
              <Text size="sm" c="dimmed" mt={2}>
                {perfil.ci}
              </Text>
            </div>
          </header>

          <SeccionPerfil id="perfil-datos-personales" titulo={labels.personalData}>
            <dl className={classes.grid}>
              <Dato icono={<IconId size={16} />} etiqueta={labels.ci} valor={perfil.ci} />
              <Dato icono={<IconUser size={16} />} etiqueta={labels.name} valor={perfil.nombre} />
              <Dato icono={<IconUser size={16} />} etiqueta={labels.surname} valor={perfil.apellido} />
              <Dato icono={<IconMail size={16} />} etiqueta={labels.email} valor={perfil.email ?? undefined} />
              <Dato
                icono={<IconCalendar size={16} />}
                etiqueta={labels.birthDate}
                valor={formatearFecha(perfil.fechaNacimiento)}
              />
            </dl>
          </SeccionPerfil>

          <SeccionPerfil id="perfil-cuenta" titulo={labels.account}>
            <dl className={classes.grid}>
              <Dato
                icono={<IconShield size={16} />}
                etiqueta={labels.roles}
                valor={
                  perfil.roles.length ? (
                    <Group gap={6}>
                      {perfil.roles.map((rol) => (
                        <Badge
                          key={rol}
                          variant={rol === rolSesion ? "filled" : "light"}
                          color="primary"
                          radius="sm"
                        >
                          {etiquetaRol(rol)}
                        </Badge>
                      ))}
                    </Group>
                  ) : (
                    labels.noRoles
                  )
                }
              />
            </dl>
          </SeccionPerfil>

          {children}
        </article>
      )}
    </Stack>
  );
}
