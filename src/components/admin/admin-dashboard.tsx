"use client";

import { Tabs, Group, Text, Badge, Button, Paper, SimpleGrid, ThemeIcon, Stack, Flex } from "@mantine/core";
import { IconLayoutDashboard, IconDeviceDesktop, IconUsers, IconKey, IconLogout, IconPackage, IconChartPie } from "@tabler/icons-react";
import { signOut } from "next-auth/react";
import { DeviceRequestsTab } from "./tabs/device-requests-tab";
import { DevicesTab } from "./tabs/devices-tab";
import { TraineesTab } from "./tabs/trainees-tab";
import { TokensTab } from "./tabs/tokens-tab";
import { AnalyticsTab } from "./tabs/analytics-tab";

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
    <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
      <Paper shadow="xs" p="sm" px="lg" style={{ position: "sticky", top: 0, zIndex: 20, borderRadius: 0 }}>
        <Flex justify="space-between" align="center">
          <Group gap="sm">
            <ThemeIcon color="red" size="md" radius="sm">
              <IconLayoutDashboard size={16} />
            </ThemeIcon>
            <Text fw={600} size="md">Admin Panel</Text>
            <Badge color="red" variant="light" size="sm">{user?.email}</Badge>
          </Group>
          <Button
            variant="subtle"
            color="gray"
            size="xs"
            leftSection={<IconLogout size={14} />}
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            Sign Out
          </Button>
        </Flex>
      </Paper>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
        <SimpleGrid cols={{ base: 2, md: 4 }} mb="lg">
          <StatCard label="Device Requests" value={deviceRequests.length} icon={<IconPackage size={20} />} color="blue" />
          <StatCard label="Active Devices" value={devices.filter((d: any) => d.status === "ACTIVE").length} icon={<IconDeviceDesktop size={20} />} color="green" />
          <StatCard label="Trainees" value={trainees.length} icon={<IconUsers size={20} />} color="violet" />
          <StatCard label="Tokens Issued" value={tokens.length} icon={<IconKey size={20} />} color="orange" />
        </SimpleGrid>

        <Tabs defaultValue="dashboard" variant="outline">
          <Tabs.List mb="md">
            <Tabs.Tab value="dashboard" leftSection={<IconChartPie size={16} />}>Dashboard</Tabs.Tab>
            <Tabs.Tab value="requests" leftSection={<IconPackage size={16} />}>Requests</Tabs.Tab>
            <Tabs.Tab value="devices" leftSection={<IconDeviceDesktop size={16} />}>Devices</Tabs.Tab>
            <Tabs.Tab value="trainees" leftSection={<IconUsers size={16} />}>Trainees</Tabs.Tab>
            <Tabs.Tab value="tokens" leftSection={<IconKey size={16} />}>Tokens</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="dashboard">
            <AnalyticsTab trainees={trainees} />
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
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: React.ReactNode; color: string }) {
  return (
    <Paper shadow="xs" p="md" radius="md" withBorder>
      <Group gap="md">
        <ThemeIcon color={color} variant="light" size="lg" radius="md">
          {icon}
        </ThemeIcon>
        <Stack gap={0}>
          <Text size="xl" fw={700}>{value}</Text>
          <Text size="xs" c="dimmed">{label}</Text>
        </Stack>
      </Group>
    </Paper>
  );
}
