"use client";

import { Box, Container, Grid, GridCol } from "@mantine/core";
import { labels } from "./labels";
import { Logo } from "./Logo";
import classes from "./Footer.module.css";

const legalLinks = [labels.accessibility, labels.terms, labels.privacy];

const noNavegar = (e: React.MouseEvent) => e.preventDefault();

export function Footer() {
  return (
    <Box component="footer" className={classes.footer}>
      <Container size="xl">
        <h2 className={classes.hidden}>{labels.footerTitle}</h2>
        <Grid gap="xl">
          <GridCol span={{ base: 12, md: 3 }}>
            <a href="#" onClick={noNavegar} className={classes.logo}>
              <Logo tamanio={72} />
            </a>
          </GridCol>
        </Grid>

        <ul className={classes.disclaimer}>
          <li>{labels.officialSite}</li>
          {legalLinks.map((label) => (
            <li key={label}>
              <a href="#" onClick={noNavegar}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </Box>
  );
}
