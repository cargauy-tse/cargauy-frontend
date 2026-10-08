import "@mantine/core/styles.css";

import type { Metadata } from "next";
import { Open_Sans, Sora } from "next/font/google";
import {
  ColorSchemeScript,
  Container,
  MantineProvider,
  mantineHtmlProps,
} from "@mantine/core";
import { theme } from "../theme";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
});

export const metadata: Metadata = {
  title: "carga.uy - Frontoffice",
  description: "Gestión de empresas, vehículos, guías e infracciones",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${openSans.variable} ${sora.variable}`}
      {...mantineHtmlProps}
    >
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <MantineProvider theme={theme}>
          <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
            <Header />
            <main id="main-content" style={{ flex: 1 }}>
              <Container py="xl" size="xl">
                {children}
              </Container>
            </main>
            <Footer />
          </div>
        </MantineProvider>
      </body>
    </html>
  );
}
