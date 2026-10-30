import { Badge, Group, HoverCard, Stack } from "@mantine/core";
import { etiquetaRol } from "../../features/usuarios/roles";

type Props = {
  roles: string[];
  gap?: number;
  max?: number;
};

export function BadgesRoles({ roles, gap = 6, max }: Props) {
  const visibles = max != null && roles.length > max ? roles.slice(0, max) : roles;
  const ocultos = roles.slice(visibles.length);
  const compacto = max != null;

  return (
    <Group gap={gap} wrap={compacto ? "nowrap" : "wrap"} miw={0}>
      {visibles.map((rol) => (
        <Badge
          key={rol}
          variant="light"
          color="primary"
          radius="sm"
          style={compacto ? { flexShrink: 1, minWidth: 0 } : { flexShrink: 0 }}
        >
          {etiquetaRol(rol)}
        </Badge>
      ))}
      {ocultos.length > 0 && (
        <HoverCard position="bottom-start" shadow="md" withinPortal>
          <HoverCard.Target>
            <Badge
              variant="outline"
              color="primary"
              radius="sm"
              style={{ flexShrink: 0, cursor: "default" }}
              onClick={(e) => e.stopPropagation()}
            >
              +{ocultos.length}
            </Badge>
          </HoverCard.Target>
          <HoverCard.Dropdown p="xs">
            <Stack gap={4} align="flex-start">
              {ocultos.map((rol) => (
                <Badge key={rol} variant="light" color="primary" radius="sm">
                  {etiquetaRol(rol)}
                </Badge>
              ))}
            </Stack>
          </HoverCard.Dropdown>
        </HoverCard>
      )}
    </Group>
  );
}
