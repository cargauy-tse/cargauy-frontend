import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  transpilePackages: ["@cargauy/google-maps", "@cargauy/layout", "@cargauy/perfil-usuario", "@cargauy/tabla-paginada"],
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    optimizePackageImports: ["@mantine/core", "@mantine/hooks"],
    agentUpgrade: "security",
  },
};

export default nextConfig;
