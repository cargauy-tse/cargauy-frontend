import { Badge, Group } from "@mantine/core";
import { etiquetaRol } from "../../features/usuarios/roles";

export function BadgesRoles({ roles, gap = 6 }: { roles: string[]; gap?: number }) {
  return (
    <Group gap={gap}>
      {roles.map((rol) => (
        <Badge key={rol} variant="light" color="primary" radius="sm">
          {etiquetaRol(rol)}
        </Badge>
      ))}
    </Group>
  );
}
