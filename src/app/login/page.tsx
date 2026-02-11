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
              background: "linear-gradient(180deg, #000000 0%, #1d1d1f 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2rem",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Subtle gradient orb */}
            <Box style={{
              position: "absolute",
              top: "-20%",
              right: "-30%",
              width: "80%",
              height: "80%",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255, 59, 48, 0.08) 0%, transparent 70%)",
              filter: "blur(60px)",
              pointerEvents: "none",
            }} />

            <Stack gap="xl" style={{ width: "100%", maxWidth: 360, position: "relative", zIndex: 1 }}>
              {/* Logo */}
              <Box
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 18,
                  background: "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 8,
                  boxShadow: "0 8px 32px rgba(255, 59, 48, 0.3)",
                }}
              >
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="white"/>
                </svg>
              </Box>

              <Stack gap={6}>
                <Title
                  order={1}
                  c="white"
                  fw={700}
                  style={{ 
                    fontSize: "2.25rem",
                    letterSpacing: "-0.03em",
                    lineHeight: 1.1,
                  }}
                >
                  Welcome back
                </Title>
                <Text c="#98989d" size="md" style={{ lineHeight: 1.5 }}>
                  Sign in to CPR Training Portal
                </Text>
              </Stack>

              <Stack gap="md" mt="lg">
                <Button
                  size="lg"
                  radius="xl"
                  variant="white"
                  leftSection={<GoogleIcon />}
                  onClick={handleGoogleAuth}
                  loading={isLoading}
                  loaderProps={{ type: "dots" }}
                  className="apple-btn"
                  styles={{
                    root: {
                      height: 56,
                      backgroundColor: "#ffffff",
                      color: "#1d1d1f",
                      border: "none",
                      fontWeight: 600,
                      fontSize: "1rem",
                      boxShadow: "0 2px 12px rgba(0, 0, 0, 0.15)",
                    },
                  }}
                >
                  Continue with Google
                </Button>
              </Stack>

              <Text size="sm" c="#636366" ta="center" mt="xl">
                Don&apos;t have an account?{" "}
                <Anchor c="#0a84ff" fw={500} style={{ textDecoration: "none" }}>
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
              position: "relative",
            }}
          >
            {/* Gradient overlay */}
            <Box
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(135deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.25) 100%)",
              }}
            />
            {/* Bottom text */}
            <Box
              style={{
                position: "absolute",
                bottom: 48,
                left: 48,
                right: 48,
              }}
            >
              <Box
                style={{
                  background: "rgba(255, 255, 255, 0.12)",
                  backdropFilter: "saturate(180%) blur(20px)",
                  WebkitBackdropFilter: "saturate(180%) blur(20px)",
                  borderRadius: 20,
                  padding: "24px 28px",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <Text 
                  c="white" 
                  size="xl" 
                  fw={700}
                  style={{ letterSpacing: "-0.01em" }}
                >
                  Saudi Heart Association
                </Text>
                <Text 
                  c="rgba(255,255,255,0.7)" 
                  size="sm" 
                  mt={6}
                >
                  CPR Training & Certification Platform
                </Text>
              </Box>
            </Box>
          </Box>
        </Grid.Col>
      </Grid>
    </Box>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}
