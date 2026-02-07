"use client";

import {
  Paper,
  Title,
  Text,
  Button,
  Stack,
  Box,
  Anchor,
  Grid,
} from "@mantine/core";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch (error) {
      console.error("Auth error:", error);
      setIsLoading(false);
    }
  };

  return (
    <Box style={{ minHeight: "100vh" }}>
      <Grid gutter={0} style={{ minHeight: "100vh" }}>
        {/* Left side - Login form */}
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Box
            style={{
              minHeight: "100vh",
              background: "#2e2e2e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2rem",
            }}
          >
            <Stack gap="xl" style={{ width: "100%", maxWidth: 340 }}>
              <Title
                order={2}
                c="white"
                fw={400}
                style={{ fontStyle: "italic" }}
              >
                Welcome to{" "}
                <Text
                  span
                  c="#228be6"
                  inherit
                  style={{ fontStyle: "italic" }}
                >
                  CPR Training!
                </Text>
              </Title>

              <Stack gap="md">
                <Button
                  size="md"
                  radius="sm"
                  variant="default"
                  leftSection={<GoogleIcon />}
                  onClick={handleGoogleAuth}
                  loading={isLoading}
                  loaderProps={{ type: "dots" }}
                  styles={{
                    root: {
                      height: 44,
                      backgroundColor: "#fff",
                      border: "none",
                      "&:hover": {
                        backgroundColor: "#f8f9fa",
                      },
                    },
                  }}
                >
                  Continue with Google
                </Button>
              </Stack>

              <Text size="sm" c="dimmed" ta="center">
                Don&apos;t have an account?{" "}
                <Anchor c="#228be6" fw={500}>
                  Contact Admin
                </Anchor>
              </Text>
            </Stack>
          </Box>
        </Grid.Col>

        {/* Right side - Image */}
        <Grid.Col span={{ base: 0, md: 7 }} visibleFrom="md">
          <Box
            style={{
              minHeight: "100vh",
              backgroundImage:
                "url(https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?q=80&w=1920)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        </Grid.Col>
      </Grid>
    </Box>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}
