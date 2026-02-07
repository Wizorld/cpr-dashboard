"use client";

import { Paper, Text, SimpleGrid, Stack, Group, Badge, ThemeIcon, RingProgress, Progress, Table } from "@mantine/core";
import { IconPackage, IconDeviceDesktop, IconUsers, IconClipboardCheck, IconUserShield } from "@tabler/icons-react";

interface SystemOverviewTabProps {
  requests: any[];
  devices: any[];
  admins: any[];
  stats: {
    totalAdmins: number;
    totalTrainees: number;
    totalDevices: number;
    totalExams: number;
    pendingRequests: number;
  };
}

function getDeviceStatus(device: any) {
  const sub = device.subscriptions?.[0];
  if (device.status === "AVAILABLE") return "available";
  if (!sub) return "inactive";
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const start = new Date(sub.startDate); start.setHours(0, 0, 0, 0);
  const end = new Date(sub.endDate); end.setHours(23, 59, 59, 999);
  if (now >= start && now <= end) return "active";
  return "inactive";
}

export function SystemOverviewTab({ requests, devices, admins, stats }: SystemOverviewTabProps) {
  // Request breakdown
  const pendingCount = requests.filter((r) => r.status === "PENDING").length;
  const approvedCount = requests.filter((r) => r.status === "APPROVED").length;
  const deliveredCount = requests.filter((r) => r.status === "DELIVERED").length;
  const rejectedCount = requests.filter((r) => r.status === "REJECTED").length;

  // Device breakdown
  const activeDevices = devices.filter((d) => getDeviceStatus(d) === "active").length;
  const availableDevices = devices.filter((d) => getDeviceStatus(d) === "available").length;
  const inactiveDevices = devices.length - activeDevices - availableDevices;

  const deviceTotal = devices.length;
  const activePct = deviceTotal > 0 ? Math.round((activeDevices / deviceTotal) * 100) : 0;
  const availablePct = deviceTotal > 0 ? Math.round((availableDevices / deviceTotal) * 100) : 0;
  const inactivePct = deviceTotal > 0 ? Math.round((inactiveDevices / deviceTotal) * 100) : 0;

  // Total devices requested (sum of all request quantities)
  const totalRequested = requests.reduce((sum, r) => sum + (r.quantity || 0), 0);

  // Per-admin device stock
  const adminDeviceMap = new Map<string, { name: string; email: string; total: number; active: number; available: number }>();
  for (const d of devices) {
    const admin = d.request?.requestedBy;
    const key = admin?.email || "unknown";
    if (!adminDeviceMap.has(key)) {
      adminDeviceMap.set(key, { name: admin?.name || "—", email: key, total: 0, active: 0, available: 0 });
    }
    const entry = adminDeviceMap.get(key)!;
    entry.total++;
    const s = getDeviceStatus(d);
    if (s === "active") entry.active++;
    else if (s === "available") entry.available++;
  }
  const adminDeviceList = Array.from(adminDeviceMap.values()).sort((a, b) => b.total - a.total);

  return (
    <Stack gap="lg">
      {/* Top stat cards */}
      <SimpleGrid cols={{ base: 2, md: 5 }}>
        <StatCard label="Admins" value={stats.totalAdmins} icon={<IconUserShield size={18} />} color="blue" />
        <StatCard label="Trainees" value={stats.totalTrainees} icon={<IconUsers size={18} />} color="violet" />
        <StatCard label="Devices" value={stats.totalDevices} icon={<IconDeviceDesktop size={18} />} color="green" />
        <StatCard label="Exams" value={stats.totalExams} icon={<IconClipboardCheck size={18} />} color="orange" />
        <StatCard label="Pending Requests" value={stats.pendingRequests} icon={<IconPackage size={18} />} color="red" />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, md: 2 }}>
        {/* Request Pipeline */}
        <Paper shadow="xs" p="lg" radius="md" withBorder>
          <Group gap="xs" mb="lg">
            <ThemeIcon color="blue" variant="light" size="sm"><IconPackage size={14} /></ThemeIcon>
            <Text size="sm" fw={600} tt="uppercase" c="dimmed">Request Pipeline</Text>
            <Badge variant="light" color="gray" size="xs">{requests.length} total</Badge>
          </Group>
          <Stack gap="md">
            <PipelineRow label="Pending" count={pendingCount} total={requests.length} color="yellow" />
            <PipelineRow label="Approved" count={approvedCount} total={requests.length} color="blue" />
            <PipelineRow label="Delivered" count={deliveredCount} total={requests.length} color="green" />
            <PipelineRow label="Rejected" count={rejectedCount} total={requests.length} color="red" />
          </Stack>
          <Group justify="space-between" mt="md" pt="md" style={{ borderTop: "1px solid var(--mantine-color-gray-2)" }}>
            <Text size="xs" c="dimmed">Total devices requested</Text>
            <Text size="sm" fw={600}>{totalRequested}</Text>
          </Group>
        </Paper>

        {/* Device Stock */}
        <Paper shadow="xs" p="lg" radius="md" withBorder>
          <Group gap="xs" mb="lg">
            <ThemeIcon color="green" variant="light" size="sm"><IconDeviceDesktop size={14} /></ThemeIcon>
            <Text size="sm" fw={600} tt="uppercase" c="dimmed">Device Stock</Text>
            <Badge variant="light" color="gray" size="xs">{deviceTotal} total</Badge>
          </Group>
          <Group justify="center" mb="md">
            <RingProgress
              size={140}
              thickness={16}
              roundCaps
              sections={[
                { value: availablePct, color: "teal", tooltip: `In Stock: ${availableDevices}` },
                { value: activePct, color: "green", tooltip: `Deployed: ${activeDevices}` },
                { value: inactivePct, color: "gray", tooltip: `Expired: ${inactiveDevices}` },
              ]}
              label={<Text ta="center" size="lg" fw={700}>{deviceTotal}</Text>}
            />
          </Group>
          <SimpleGrid cols={3}>
            <Stack gap={2} align="center">
              <Badge color="teal" variant="light" size="lg">{availableDevices}</Badge>
              <Text size="xs" c="dimmed">In Stock</Text>
            </Stack>
            <Stack gap={2} align="center">
              <Badge color="green" variant="light" size="lg">{activeDevices}</Badge>
              <Text size="xs" c="dimmed">Deployed</Text>
            </Stack>
            <Stack gap={2} align="center">
              <Badge color="gray" variant="light" size="lg">{inactiveDevices}</Badge>
              <Text size="xs" c="dimmed">Expired</Text>
            </Stack>
          </SimpleGrid>
        </Paper>
      </SimpleGrid>

      {/* Stock by Admin */}
      <Paper shadow="xs" radius="md" withBorder>
        <Group gap="xs" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <ThemeIcon color="violet" variant="light" size="sm"><IconUsers size={14} /></ThemeIcon>
          <Text size="sm" fw={600} tt="uppercase" c="dimmed">Stock by Admin</Text>
        </Group>
        {adminDeviceList.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" size="sm">No devices allocated yet.</Text>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Admin</Table.Th>
                <Table.Th ta="center">Total</Table.Th>
                <Table.Th ta="center">In Stock</Table.Th>
                <Table.Th ta="center">Deployed</Table.Th>
                <Table.Th ta="center">Requests</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {adminDeviceList.map((a) => {
                const adminData = admins.find((adm: any) => adm.email === a.email);
                return (
                  <Table.Tr key={a.email}>
                    <Table.Td>
                      <Stack gap={0}>
                        <Text size="sm" fw={500}>{a.name}</Text>
                        <Text size="xs" c="dimmed">{a.email}</Text>
                      </Stack>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="blue" variant="light" size="sm">{a.total}</Badge>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="teal" variant="light" size="sm">{a.available}</Badge>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="green" variant="light" size="sm">{a.active}</Badge>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="violet" variant="light" size="sm">{adminData?._count?.deviceRequests || 0}</Badge>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: React.ReactNode; color: string }) {
  return (
    <Paper shadow="xs" p="md" radius="md" withBorder>
      <Group gap="md">
        <ThemeIcon color={color} variant="light" size="lg" radius="md">{icon}</ThemeIcon>
        <Stack gap={0}>
          <Text size="xl" fw={700}>{value}</Text>
          <Text size="xs" c="dimmed">{label}</Text>
        </Stack>
      </Group>
    </Paper>
  );
}

function PipelineRow({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <Stack gap={4}>
      <Group justify="space-between">
        <Group gap="xs">
          <Badge color={color} variant="dot" size="sm">{label}</Badge>
        </Group>
        <Text size="sm" fw={600}>{count}</Text>
      </Group>
      <Progress value={pct} color={color} size="xs" />
    </Stack>
  );
}
