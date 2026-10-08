import { createTheme, type MantineColorsTuple } from "@mantine/core";

// Azul institucional de gub.uy (#25418e)
const primary: MantineColorsTuple = [
  "#eaeefa",
  "#d3dbf0",
  "#a6b6e0",
  "#7891d1",
  "#506fc1",
  "#3558b4",
  "#25418e",
  "#1f3677",
  "#162755",
  "#0f1b3b",
];

// Celeste de gub.uy (#0099ff)
const secondary: MantineColorsTuple = [
  "#e5f4ff",
  "#cde7ff",
  "#9acdff",
  "#63b2ff",
  "#3a9cff",
  "#1e8eff",
  "#0099ff",
  "#0080d6",
  "#0060a3",
  "#004675",
];

const gray: MantineColorsTuple = [
  "#f9f9f9",
  "#f3f3f3",
  "#e2e9f1",
  "#dcdcdc",
  "#bfc5cc",
  "#9aa1a9",
  "#7a828b",
  "#5f666f",
  "#444a52",
  "#2b3036",
];

const red: MantineColorsTuple = [
  "#ffeaea",
  "#ffd0d0",
  "#ffa0a0",
  "#ff6f6f",
  "#ff4545",
  "#ff2a2a",
  "#ff0000",
  "#d90000",
  "#b30000",
  "#8c0000",
];

const yellow: MantineColorsTuple = [
  "#fff6dc",
  "#ffefc0",
  "#ffe28f",
  "#ffd15f",
  "#fbc23a",
  "#f7b21c",
  "#f3a303",
  "#cf8a02",
  "#a97001",
  "#835800",
];

const green: MantineColorsTuple = [
  "#eaf8ee",
  "#d0efd8",
  "#a3dfb2",
  "#74cf8b",
  "#4fc16e",
  "#37b45b",
  "#28a745",
  "#279e3f",
  "#1d7e32",
  "#155f26",
];

const fontFamily =
  'var(--font-open-sans), "Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const theme = createTheme({
  colors: { primary, secondary, gray, red, yellow, green },
  primaryColor: "primary",
  primaryShade: 6,
  white: "#ffffff",
  black: "#162755",
  fontFamily,
  headings: {
    fontFamily: 'var(--font-sora), Sora, "Open Sans", sans-serif',
  },
});
