import Link from "next/link";
import { Box, Container, Grid, GridCol } from "@mantine/core";
import { I18nText } from "../I18nText";
import type { I18nKey } from "../../i18n";
import classes from "./Footer.module.css";

type FooterLink = { label: I18nKey; href: string };

const legalLinks: FooterLink[] = [
  { label: "layout.footer.accessibility", href: "https://www.gub.uy/declaracion-accesibilidad" },
  { label: "layout.footer.terms", href: "https://www.gub.uy/terminos-condiciones-uso" },
  { label: "layout.footer.privacy", href: "https://www.gub.uy/politica-de-privacidad" },
];

export function Footer() {
  return (
    <Box component="footer" className={classes.footer}>
      <Container size="xl">
        <h2 className={classes.hidden}>
          <I18nText k="layout.footer.title" />
        </h2>
        <Grid gap="xl">
          <GridCol span={{ base: 12, md: 3 }}>
            <Link href="/login" className={classes.logo}>
              <I18nText k="layout.header.brand" />
            </Link>
          </GridCol>
        </Grid>

        <ul className={classes.disclaimer}>
          <li>
            <I18nText k="layout.footer.officialSite" />
          </li>
          {legalLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>
                <I18nText k={link.label} />
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </Box>
  );
}
