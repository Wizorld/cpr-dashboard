"use client";

import { MantineProvider, createTheme, rem } from "@mantine/core";

const theme = createTheme({
  primaryColor: "dark",
  colors: {
    dark: [
      "#f5f5f7",
      "#e8e8ed",
      "#d2d2d7",
      "#86868b",
      "#6e6e73",
      "#48484a",
      "#3a3a3c",
      "#2c2c2e",
      "#1d1d1f",
      "#000000",
    ],
    red: [
      "#fff5f5", "#ffe3e3", "#ffc9c9", "#ffa8a8", "#ff8787",
      "#ff6b6b", "#fa5252", "#f03e3e", "#e03131", "#c92a2a",
    ],
    blue: [
      "#e7f5ff", "#d0ebff", "#a5d8ff", "#74c0fc", "#4dabf7",
      "#339af0", "#228be6", "#1c7ed6", "#1971c2", "#0a5eb8",
    ],
    gray: [
      "#f8f9fa", "#f1f3f5", "#e9ecef", "#dee2e6", "#ced4da",
      "#adb5bd", "#868e96", "#495057", "#343a40", "#212529",
    ],
  },
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif',
  fontFamilyMonospace:
    '"SF Mono", SFMono-Regular, ui-monospace, Menlo, Monaco, monospace',
  headings: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif',
    fontWeight: "600",
  },
  defaultRadius: "lg",
  radius: {
    xs: rem(4),
    sm: rem(8),
    md: rem(12),
    lg: rem(16),
    xl: rem(24),
  },
  shadows: {
    xs: "0 1px 2px rgba(0, 0, 0, 0.03)",
    sm: "0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)",
    md: "0 4px 8px rgba(0, 0, 0, 0.04), 0 2px 4px rgba(0, 0, 0, 0.02)",
    lg: "0 8px 16px rgba(0, 0, 0, 0.04), 0 4px 6px rgba(0, 0, 0, 0.02)",
    xl: "0 16px 32px rgba(0, 0, 0, 0.06), 0 8px 16px rgba(0, 0, 0, 0.03)",
  },
  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(24),
    xl: rem(32),
  },
  components: {
    Paper: {
      defaultProps: {
        shadow: "sm",
        radius: "lg",
        withBorder: false,
      },
    },
    Button: {
      defaultProps: {
        radius: "lg",
      },
      styles: {
        root: {
          fontWeight: 600,
          letterSpacing: "-0.01em",
        },
      },
    },
    Badge: {
      defaultProps: {
        radius: "md",
      },
      styles: {
        root: {
          fontWeight: 500,
          textTransform: "none" as const,
        },
      },
    },
    TextInput: {
      defaultProps: {
        radius: "lg",
      },
    },
    Select: {
      defaultProps: {
        radius: "lg",
      },
    },
    Modal: {
      defaultProps: {
        radius: "xl",
        overlayProps: {
          backgroundOpacity: 0.25,
          blur: 12,
        },
      },
    },
    Table: {
      styles: {
        table: {
          fontSize: rem(14),
        },
        th: {
          fontWeight: 500,
          color: "#86868b",
          fontSize: rem(11),
          textTransform: "uppercase" as const,
          letterSpacing: "0.04em",
        },
      },
    },
    Tabs: {
      styles: {
        tab: {
          fontWeight: 500,
          fontSize: rem(14),
          letterSpacing: "-0.01em",
        },
      },
    },
    ThemeIcon: {
      defaultProps: {
        radius: "lg",
      },
    },
    Alert: {
      defaultProps: {
        radius: "lg",
      },
    },
    Pagination: {
      defaultProps: {
        radius: "lg",
      },
    },
  },
});

export function MantineAppProvider({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      {children}
    </MantineProvider>
  );
}
