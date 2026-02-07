"use client";

import { MantineProvider, createTheme } from "@mantine/core";

const theme = createTheme({
  primaryColor: "red",
  colors: {
    red: [
      "#ffeaec",
      "#fdd4d6",
      "#f4a7ac",
      "#ec777e",
      "#e64e57",
      "#e3353f",
      "#C10E21",
      "#c81b26",
      "#b31220",
      "#9e0419",
    ],
  },
  fontFamily: "var(--font-geist-sans), sans-serif",
  defaultRadius: "md",
});

export function MantineAppProvider({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      {children}
    </MantineProvider>
  );
}
