"use client";

import { Tabs, Group, Text, Badge, Button, Paper, ThemeIcon, Flex } from "@mantine/core";
import { IconSettings, IconPackage, IconUsers, IconLogout, IconBoxSeam } from "@tabler/icons-react";
import { signOut } from "next-auth/react";
import { SystemRequestsTab } from "./tabs/system-requests-tab";
import { SystemAdminsTab } from "./tabs/system-admins-tab";
import { SystemStockTab } from "./tabs/system-stock-tab";

interface SystemAdminDashboardProps {
  user: any;
  requests: any[];
  devices: any[];
  admins: any[];
  stock: any[];
  stats: {
    totalAdmins: number;
    totalTrainees: number;
    totalDevices: number;
    totalExams: number;
    pendingRequests: number;
    stockAvailable: number;
    stockTotal: number;
  };
}

export function SystemAdminDashboard({ user, requests, admins, stock, stats }: SystemAdminDashboardProps) {
  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
      <Paper shadow="xs" p="sm" px="lg" style={{ position: "sticky", top: 0, zIndex: 20, borderRadius: 0 }}>
        <Flex justify="space-between" align="center">
          <Group gap="sm">
            <ThemeIcon color="dark" size="md" radius="sm">
              <IconSettings size={16} />
            </ThemeIcon>
            <Text fw={600} size="md">System Admin</Text>
            <Badge color="dark" variant="light" size="sm">{user?.email}</Badge>
            {stats.pendingRequests > 0 && (
              <Badge color="red" variant="filled" size="sm">{stats.pendingRequests} pending</Badge>
            )}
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
        <Tabs defaultValue="requests" variant="outline">
          <Tabs.List mb="md">
            <Tabs.Tab value="requests" leftSection={<IconPackage size={16} />}>
              Requests
              {stats.pendingRequests > 0 && (
                <Badge color="red" variant="filled" size="xs" ml={6}>{stats.pendingRequests}</Badge>
              )}
            </Tabs.Tab>
            <Tabs.Tab value="stock" leftSection={<IconBoxSeam size={16} />}>
              Stock
              <Badge color="teal" variant="light" size="xs" ml={6}>{stats.stockAvailable}/{stats.stockTotal}</Badge>
            </Tabs.Tab>
            <Tabs.Tab value="admins" leftSection={<IconUsers size={16} />}>Admins</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="requests">
            <SystemRequestsTab requests={requests} stock={stock} />
          </Tabs.Panel>
          <Tabs.Panel value="stock">
            <SystemStockTab stock={stock} />
          </Tabs.Panel>
          <Tabs.Panel value="admins">
            <SystemAdminsTab admins={admins} />
          </Tabs.Panel>
        </Tabs>
      </div>
    </div>
  );
}
