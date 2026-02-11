"use client";

import { Tabs, Group, Text, Badge, Button, Paper, Flex, ScrollArea, Box, Stack } from "@mantine/core";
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
                background: "linear-gradient(135deg, #1d1d1f 0%, #48484a 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IconSettings size={20} color="white" />
            </Box>
            <Stack gap={0}>
              <Group gap="xs">
                <Text fw={600} size="sm" c="#1d1d1f">System Admin</Text>
                {stats.pendingRequests > 0 && (
                  <Badge 
                    size="xs" 
                    variant="filled" 
                    color="red"
                    style={{ 
                      background: "#ff3b30",
                      minWidth: 18,
                      height: 18,
                      padding: "0 6px",
                    }}
                  >
                    {stats.pendingRequests}
                  </Badge>
                )}
              </Group>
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

      <Box style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
        {/* Apple-style segmented tabs */}
        <Tabs defaultValue="requests" variant="pills" radius="xl">
          <Paper 
            p="xs" 
            mb="lg" 
            style={{ 
              background: "rgba(0, 0, 0, 0.03)",
            }}
          >
            <ScrollArea scrollbarSize={0} type="auto" offsetScrollbars>
              <Tabs.List style={{ flexWrap: "nowrap", gap: 4 }}>
                <Tabs.Tab value="requests" leftSection={<IconPackage size={16} />} style={{ fontWeight: 500 }}>
                  <Group gap={6}>
                    <Text size="sm">Requests</Text>
                    {stats.pendingRequests > 0 && (
                      <Badge size="xs" variant="filled" color="red" style={{ background: "#ff3b30" }}>
                        {stats.pendingRequests}
                      </Badge>
                    )}
                  </Group>
                </Tabs.Tab>
                <Tabs.Tab value="stock" leftSection={<IconBoxSeam size={16} />} style={{ fontWeight: 500 }}>
                  <Group gap={6}>
                    <Text size="sm">Stock</Text>
                    <Badge size="xs" variant="light" color="teal">
                      {stats.stockAvailable}/{stats.stockTotal}
                    </Badge>
                  </Group>
                </Tabs.Tab>
                <Tabs.Tab value="admins" leftSection={<IconUsers size={16} />} style={{ fontWeight: 500 }}>
                  Admins
                </Tabs.Tab>
              </Tabs.List>
            </ScrollArea>
          </Paper>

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
      </Box>
    </div>
  );
}
