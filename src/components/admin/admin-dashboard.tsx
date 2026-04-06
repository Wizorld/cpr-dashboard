"use client";

import { Tabs, Group, Text, Button, Paper, SimpleGrid, Stack, Flex, ScrollArea, Box } from "@mantine/core";
import { IconLayoutDashboard, IconDeviceDesktop, IconUsers, IconKey, IconLogout, IconPackage, IconChartPie, IconHeartbeat } from "@tabler/icons-react";
import { signOut } from "next-auth/react";
import { DeviceRequestsTab } from "./tabs/device-requests-tab";
import { DevicesTab } from "./tabs/devices-tab";
import { TraineesTab } from "./tabs/trainees-tab";
import { TokensTab } from "./tabs/tokens-tab";
import { AnalyticsTab } from "./tabs/analytics-tab";
import { CprMonitorTab } from "./tabs/cpr-monitor-tab";

interface AdminDashboardProps {
  user: any;
  deviceRequests: any[];
  devices: any[];
  availableDevices: any[];
  trainees: any[];
  tokens: any[];
}

export function AdminDashboard({ user, deviceRequests, devices, availableDevices, trainees, tokens }: AdminDashboardProps) {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #f5f5f7 0%, #ffffff 100%)" }}>
      {/* Apple-style frosted glass header */}
      <Paper 
        shadow="none" 
        p="sm" 
        px={{ base: "md", sm: "xl" }} 
        style={{ 
          position: "sticky", 
          top: 0, 
          zIndex: 100, 
          borderRadius: 0,
          background: "rgba(255, 255, 255, 0.72)",
          backdropFilter: "saturate(180%) blur(20px)",
          WebkitBackdropFilter: "saturate(180%) blur(20px)",
          borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap="xs">
          <Group gap="sm">
            <Box
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IconLayoutDashboard size={20} color="white" />
            </Box>
            <Stack gap={0}>
              <Text fw={600} size="sm" c="#1d1d1f">Admin Portal</Text>
              <Text size="xs" c="#86868b">{user?.email}</Text>
            </Stack>
          </Group>
          <Button
            variant="subtle"
            color="gray"
            size="xs"
            leftSection={<IconLogout size={14} />}
            onClick={() => signOut({ callbackUrl: "/login" })}
            style={{ color: "#86868b" }}
          >
            Sign Out
          </Button>
        </Flex>
      </Paper>

      <Box style={{ maxWidth: 1200, margin: "0 auto" }} p={{ base: "sm", sm: "md", md: "lg" }} px={{ base: "xs", sm: "md" }}>
        {/* Apple-style stat cards */}
        <SimpleGrid cols={{ base: 2, sm: 2, md: 4 }} mb="xl" spacing="md">
          <StatCard label="Requests" value={deviceRequests.length} icon={<IconPackage size={20} />} gradient="linear-gradient(135deg, #007aff 0%, #5ac8fa 100%)" />
          <StatCard label="Active Devices" value={devices.filter((d: any) => d.status === "ACTIVE").length} icon={<IconDeviceDesktop size={20} />} gradient="linear-gradient(135deg, #34c759 0%, #30d158 100%)" />
          <StatCard label="Trainees" value={trainees.length} icon={<IconUsers size={20} />} gradient="linear-gradient(135deg, #af52de 0%, #bf5af2 100%)" />
          <StatCard label="Tokens" value={tokens.length} icon={<IconKey size={20} />} gradient="linear-gradient(135deg, #ff9500 0%, #ffcc00 100%)" />
        </SimpleGrid>

        {/* Apple-style segmented tabs */}
        <Tabs defaultValue="dashboard" variant="pills" radius="xl">
          <Paper 
            p="xs" 
            mb="lg" 
            style={{ 
              background: "rgba(0, 0, 0, 0.03)",
            }}
          >
            <ScrollArea scrollbarSize={0} type="auto" offsetScrollbars>
              <Tabs.List style={{ flexWrap: "wrap", gap: 4 }}>
                <Tabs.Tab value="dashboard" leftSection={<IconChartPie size={16} />} style={{ fontWeight: 500 }}>
                  Dashboard
                </Tabs.Tab>
                <Tabs.Tab value="cpr-monitor" leftSection={<IconHeartbeat size={16} />} style={{ fontWeight: 500 }}>
                  CPR Monitor
                </Tabs.Tab>
                <Tabs.Tab value="requests" leftSection={<IconPackage size={16} />} style={{ fontWeight: 500 }}>
                  Requests
                </Tabs.Tab>
                <Tabs.Tab value="devices" leftSection={<IconDeviceDesktop size={16} />} style={{ fontWeight: 500 }}>
                  Devices
                </Tabs.Tab>
                <Tabs.Tab value="trainees" leftSection={<IconUsers size={16} />} style={{ fontWeight: 500 }}>
                  Trainees
                </Tabs.Tab>
                <Tabs.Tab value="tokens" leftSection={<IconKey size={16} />} style={{ fontWeight: 500 }}>
                  Tokens
                </Tabs.Tab>
              </Tabs.List>
            </ScrollArea>
          </Paper>

          <Tabs.Panel value="dashboard">
            <AnalyticsTab trainees={trainees} />
          </Tabs.Panel>
          <Tabs.Panel value="cpr-monitor">
            <CprMonitorTab />
          </Tabs.Panel>
          <Tabs.Panel value="requests">
            <DeviceRequestsTab requests={deviceRequests} />
          </Tabs.Panel>
          <Tabs.Panel value="devices">
            <DevicesTab devices={devices} availableDevices={availableDevices} />
          </Tabs.Panel>
          <Tabs.Panel value="trainees">
            <TraineesTab trainees={trainees} />
          </Tabs.Panel>
          <Tabs.Panel value="tokens">
            <TokensTab tokens={tokens} devices={devices} trainees={trainees} />
          </Tabs.Panel>
        </Tabs>
      </Box>
    </div>
  );
}

function StatCard({ label, value, icon, gradient }: { label: string; value: number; icon: React.ReactNode; gradient: string }) {
  return (
    <Paper 
      p="lg" 
      className="apple-card"
      style={{ 
        background: "#ffffff",
        border: "none",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)",
        cursor: "default",
      }}
    >
      <Group gap="md" wrap="nowrap">
        <Box
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
          }}
        >
          {icon}
        </Box>
        <Stack gap={2}>
          <Text size="1.5rem" fw={700} c="#1d1d1f" style={{ lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</Text>
          <Text size="xs" c="#86868b" fw={500}>{label}</Text>
        </Stack>
      </Group>
    </Paper>
  );
}
